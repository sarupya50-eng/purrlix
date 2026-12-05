use reqwest::{header::USER_AGENT, Client, Url};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha512};
use std::{path::{Path, PathBuf}, time::Duration};
use tauri::{AppHandle, Manager};
use tokio::{fs, sync::Mutex};
use uuid::Uuid;

const API: &str = "https://api.modrinth.com/v2";
const MAX_MOD_BYTES: usize = 100 * 1024 * 1024;
const MAX_PACK_BYTES: usize = 256 * 1024 * 1024;
static PROFILE_LOCK: Mutex<()> = Mutex::const_new(());

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Profile {
    pub id: String,
    pub name: String,
    pub game_version: String,
    pub loader: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectHit {
    pub project_id: String,
    pub slug: String,
    pub title: String,
    pub description: String,
    pub icon_url: Option<String>,
    pub downloads: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledAsset {
    pub file_name: String,
    pub project_id: String,
    pub project_title: String,
    pub version_number: String,
    pub asset_type: String,
}

#[derive(Serialize, Deserialize, Default)]
struct ProfileIndex { profiles: Vec<Profile> }

#[derive(Deserialize)]
struct SearchResponse { hits: Vec<ProjectHit> }
#[derive(Deserialize)]
struct ProjectVersion {
    version_number: String,
    files: Vec<VersionFile>,
    #[serde(default)]
    dependencies: Vec<Dependency>,
}
#[derive(Deserialize)]
struct VersionFile {
    url: String,
    filename: String,
    primary: bool,
    hashes: Hashes,
}
#[derive(Deserialize)]
struct Hashes { sha512: String }
#[derive(Deserialize)]
struct Dependency {
    dependency_type: String,
    project_id: Option<String>,
    version_id: Option<String>,
}

fn data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    app.path().app_data_dir().map_err(|e| format!("Cannot locate Purrlix data directory: {e}"))
}
fn profiles_path(app: &AppHandle) -> Result<PathBuf, String> { Ok(data_dir(app)?.join("profiles.json")) }
fn valid_profile_id(id: &str) -> Result<(), String> {
    Uuid::parse_str(id).map(|_| ()).map_err(|_| "Invalid profile identifier".into())
}
fn profile_dir(app: &AppHandle, id: &str) -> Result<PathBuf, String> {
    valid_profile_id(id)?;
    Ok(data_dir(app)?.join("profiles").join(id))
}
async fn read_index(app: &AppHandle) -> Result<ProfileIndex, String> {
    let path = profiles_path(app)?;
    match fs::read(path).await {
        Ok(bytes) => serde_json::from_slice(&bytes).map_err(|e| format!("Profile data is invalid: {e}")),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(ProfileIndex::default()),
        Err(error) => Err(format!("Cannot read profiles: {error}")),
    }
}
async fn save_index(app: &AppHandle, index: &ProfileIndex) -> Result<(), String> {
    let path = profiles_path(app)?;
    if let Some(parent) = path.parent() { fs::create_dir_all(parent).await.map_err(|e| e.to_string())?; }
    let bytes = serde_json::to_vec_pretty(index).map_err(|e| e.to_string())?;
    let temp = path.with_extension("json.tmp");
    fs::write(&temp, bytes).await.map_err(|e| format!("Cannot save profiles: {e}"))?;
    fs::rename(&temp, &path).await.map_err(|e| format!("Cannot finalize profile data: {e}"))
}
fn clean_version(value: &str) -> Result<(), String> {
    if value.is_empty() || value.len() > 32 || !value.chars().all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_') {
        return Err("Enter a valid Minecraft version, such as 1.21.1".into());
    }
    Ok(())
}

#[tauri::command]
pub async fn list_profiles(app: AppHandle) -> Result<Vec<Profile>, String> {
    let _guard = PROFILE_LOCK.lock().await;
    let mut index = read_index(&app).await?;
    if index.profiles.is_empty() {
        index.profiles.push(Profile { id: Uuid::new_v4().to_string(), name: "Default profile".into(), game_version: "1.21.1".into(), loader: "Fabric".into() });
        save_index(&app, &index).await?;
    }
    Ok(index.profiles)
}

#[tauri::command]
pub async fn create_profile(app: AppHandle, name: String, game_version: String) -> Result<Vec<Profile>, String> {
    let name = name.trim();
    if name.is_empty() || name.len() > 48 || name.chars().any(char::is_control) { return Err("Profile name must be 1–48 printable characters".into()); }
    clean_version(&game_version)?;
    let _guard = PROFILE_LOCK.lock().await;
    let mut index = read_index(&app).await?;
    if index.profiles.len() >= 20 { return Err("A maximum of 20 profiles is supported".into()); }
    let profile = Profile { id: Uuid::new_v4().to_string(), name: name.into(), game_version, loader: "Fabric".into() };
    let dir = profile_dir(&app, &profile.id)?;
    fs::create_dir_all(dir.join("mods")).await.map_err(|e| format!("Cannot create profile: {e}"))?;
    fs::create_dir_all(dir.join("resourcepacks")).await.map_err(|e| format!("Cannot create profile: {e}"))?;
    index.profiles.push(profile);
    save_index(&app, &index).await?;
    Ok(index.profiles)
}

#[tauri::command]
pub async fn search_modrinth(query: String, game_version: String, asset_type: String) -> Result<Vec<ProjectHit>, String> {
    clean_version(&game_version)?;
    if !matches!(asset_type.as_str(), "mod" | "resourcepack") { return Err("Unsupported catalog type".into()); }
    let query = query.trim();
    if query.len() > 100 { return Err("Search query is too long".into()); }
    let project_facet = format!("project_type:{asset_type}");
    let mut facets = vec![vec![project_facet], vec![format!("versions:{game_version}")]];
    if asset_type == "mod" { facets.push(vec!["categories:fabric".into()]); }
    let facets = serde_json::to_string(&facets).map_err(|e| e.to_string())?;
    let client = Client::builder().user_agent("Purrlix/0.1.0 (https://github.com/sarupya50-eng/purrlix)").timeout(Duration::from_secs(20)).build().map_err(|e| e.to_string())?;
    client.get(format!("{API}/search")).query(&[("query", query), ("facets", &facets), ("limit", "30")])
        .send().await.map_err(|e| format!("Modrinth search failed: {e}"))?
        .error_for_status().map_err(|e| format!("Modrinth search failed: {e}"))?
        .json::<SearchResponse>().await.map(|response| response.hits).map_err(|e| format!("Could not read Modrinth response: {e}"))
}

fn safe_filename(filename: &str, asset_type: &str) -> Result<String, String> {
    let base = Path::new(filename).file_name().and_then(|v| v.to_str()).ok_or("Invalid file name")?;
    if base != filename || base.is_empty() || base.len() > 180 || base == "." || base == ".." ||
        !base.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '_' | '-' | ' ')) {
        return Err("Modrinth returned an unsafe file name".into());
    }
    let ext = Path::new(base).extension().and_then(|e| e.to_str()).unwrap_or("").to_ascii_lowercase();
    if (asset_type == "mod" && ext != "jar") || (asset_type == "resourcepack" && ext != "zip") {
        return Err("The selected Modrinth file has an unsupported extension".into());
    }
    Ok(base.into())
}

#[tauri::command]
pub async fn install_modrinth_asset(app: AppHandle, profile_id: String, project_id: String, game_version: String, asset_type: String) -> Result<InstalledAsset, String> {
    valid_profile_id(&profile_id)?;
    clean_version(&game_version)?;
    if !matches!(asset_type.as_str(), "mod" | "resourcepack") { return Err("Unsupported asset type".into()); }
    if project_id.is_empty() || project_id.len() > 64 || !project_id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-') { return Err("Invalid Modrinth project identifier".into()); }
    let root = profile_dir(&app, &profile_id)?;
    let index = read_index(&app).await?;
    let profile = index.profiles.iter().find(|p| p.id == profile_id).ok_or("Profile not found")?;
    if profile.game_version != game_version { return Err("The selected profile version changed. Refresh and try again.".into()); }

    let client = Client::builder().user_agent("Purrlix/0.1.0 (https://github.com/sarupya50-eng/purrlix)").timeout(Duration::from_secs(45)).build().map_err(|e| e.to_string())?;
    let versions_url = format!("{API}/project/{project_id}/version");
    let game_versions = serde_json::to_string(&vec![game_version.clone()]).map_err(|e| e.to_string())?;
    let loaders = serde_json::to_string(&vec!["fabric"]).map_err(|e| e.to_string())?;
    let versions = client.get(versions_url).query(&[("game_versions", game_versions.as_str()), ("loaders", loaders.as_str())]).send().await
        .map_err(|e| format!("Could not fetch compatible versions: {e}"))?.error_for_status().map_err(|e| format!("No compatible version was found: {e}"))?
        .json::<Vec<ProjectVersion>>().await.map_err(|e| format!("Could not read compatible versions: {e}"))?;
    let version = versions.into_iter().next().ok_or("No version is available for this Minecraft version and Fabric loader")?;
    if version.dependencies.iter().any(|d| d.dependency_type == "required" && (d.project_id.is_some() || d.version_id.is_some())) {
        return Err("This project has required dependencies. Dependency installation is not supported yet; install them manually or choose another project.".into());
    }
    let file = version.files.iter().find(|f| f.primary).or_else(|| version.files.first()).ok_or("This version has no downloadable file")?;
    let filename = safe_filename(&file.filename, &asset_type)?;
    let url = Url::parse(&file.url).map_err(|_| "Modrinth returned an invalid download URL")?;
    if url.scheme() != "https" || url.host_str() != Some("cdn.modrinth.com") { return Err("Download blocked: file is not hosted on the official Modrinth CDN".into()); }
    let limit = if asset_type == "mod" { MAX_MOD_BYTES } else { MAX_PACK_BYTES };
    let response = client.get(url).send().await.map_err(|e| format!("Download failed: {e}"))?.error_for_status().map_err(|e| format!("Download failed: {e}"))?;
    if response.content_length().is_some_and(|size| size > limit as u64) { return Err("File exceeds the Purrlix download size limit".into()); }
    let bytes = response.bytes().await.map_err(|e| format!("Download failed: {e}"))?;
    if bytes.is_empty() || bytes.len() > limit { return Err("Downloaded file is empty or exceeds the size limit".into()); }
    let digest = hex::encode(Sha512::digest(&bytes));
    if !digest.eq_ignore_ascii_case(&file.hashes.sha512) { return Err("File integrity check failed (SHA-512 mismatch); the file was discarded".into()); }
    let kind_dir = if asset_type == "mod" { "mods" } else { "resourcepacks" };
    let destination = root.join(kind_dir).join(&filename);
    if destination.exists() { return Err("A file with this name is already installed in this profile".into()); }
    fs::create_dir_all(destination.parent().ok_or("Invalid destination")?).await.map_err(|e| format!("Cannot create profile folder: {e}"))?;
    let temp = destination.with_extension(format!("{}.download", Path::new(&filename).extension().and_then(|e| e.to_str()).unwrap_or("file")));
    fs::write(&temp, &bytes).await.map_err(|e| format!("Cannot save downloaded file: {e}"))?;
    if let Err(error) = fs::rename(&temp, &destination).await { let _ = fs::remove_file(&temp).await; return Err(format!("Cannot finish installing file: {error}")); }
    let project_title = client.get(format!("{API}/project/{project_id}")).send().await.ok().and_then(|r| futures_project_title(r));
    Ok(InstalledAsset { file_name: filename, project_id, project_title: project_title.unwrap_or_else(|| "Modrinth project".into()), version_number: version.version_number, asset_type })
}

// Keep display metadata best-effort; installation integrity never depends on this extra lookup.
fn futures_project_title(_response: reqwest::Response) -> Option<String> { None }

#[tauri::command]
pub async fn list_installed_assets(app: AppHandle, profile_id: String, asset_type: String) -> Result<Vec<String>, String> {
    valid_profile_id(&profile_id)?;
    if !matches!(asset_type.as_str(), "mod" | "resourcepack") { return Err("Unsupported asset type".into()); }
    let kind_dir = if asset_type == "mod" { "mods" } else { "resourcepacks" };
    let dir = profile_dir(&app, &profile_id)?.join(kind_dir);
    fs::create_dir_all(&dir).await.map_err(|e| format!("Cannot read profile folder: {e}"))?;
    let mut entries = fs::read_dir(dir).await.map_err(|e| format!("Cannot read installed files: {e}"))?;
    let mut names = Vec::new();
    while let Some(entry) = entries.next_entry().await.map_err(|e| e.to_string())? {
        if entry.file_type().await.map_err(|e| e.to_string())?.is_file() {
            if let Some(name) = entry.file_name().to_str() { names.push(name.to_owned()); }
        }
    }
    names.sort();
    Ok(names)
}

#[tauri::command]
pub async fn remove_installed_asset(app: AppHandle, profile_id: String, file_name: String, asset_type: String) -> Result<(), String> {
    valid_profile_id(&profile_id)?;
    if !matches!(asset_type.as_str(), "mod" | "resourcepack") { return Err("Unsupported asset type".into()); }
    let safe = safe_filename(&file_name, &asset_type)?;
    let kind_dir = if asset_type == "mod" { "mods" } else { "resourcepacks" };
    let path = profile_dir(&app, &profile_id)?.join(kind_dir).join(safe);
    let metadata = fs::symlink_metadata(&path).await.map_err(|e| format!("Cannot find installed file: {e}"))?;
    if !metadata.file_type().is_file() { return Err("Only regular files can be removed".into()); }
    fs::remove_file(path).await.map_err(|e| format!("Cannot remove installed file: {e}"))
}

#[allow(dead_code)]
fn _is_within_profile(root: &Path, path: &Path) -> bool { path.starts_with(root) }

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![list_profiles, create_profile, search_modrinth, install_modrinth_asset, list_installed_assets, remove_installed_asset])
        .run(tauri::generate_context!())
        .expect("error while running Purrlix");
}
