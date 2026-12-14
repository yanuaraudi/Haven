use std::sync::Mutex;
use tauri::State;
use zeroize::Zeroize;
use haven_core::engine::{VaultEngine, VaultSession};
use haven_core::models::{VaultPayload, Item, Category, Tag};

pub struct AppState {
    pub session: Mutex<Option<VaultSession>>,
    pub active_path: Mutex<Option<String>>,
}

#[tauri::command]
fn unlock_vault(state: State<'_, AppState>, path: String, mut password: String) -> Result<VaultPayload, String> {
    let session = VaultEngine::unlock_vault(&path, &password)?;
    password.zeroize();
    let payload = session.payload.clone();
    *state.session.lock().unwrap() = Some(session);
    *state.active_path.lock().unwrap() = Some(path);
    Ok(payload)
}

#[tauri::command]
fn create_vault(state: State<'_, AppState>, path: String, mut password: String, vault_name: String, hint: Option<String>) -> Result<VaultPayload, String> {
    let session = VaultEngine::create_vault(&path, &password, vault_name, hint)?;
    password.zeroize();
    let payload = session.payload.clone();
    *state.session.lock().unwrap() = Some(session);
    *state.active_path.lock().unwrap() = Some(path);
    Ok(payload)
}

#[tauri::command]
fn get_vault_hint(path: String) -> Result<Option<String>, String> {
    VaultEngine::read_hint(&path)
}

#[tauri::command]
fn save_vault(
    state: State<'_, AppState>,
    items: Vec<Item>,
    categories: Option<Vec<Category>>,
    tags: Option<Vec<Tag>>,
    vault_name: Option<String>
) -> Result<(), String> {
    let mut session_guard = state.session.lock().unwrap();
    let session = session_guard.as_mut().ok_or("Vault is not unlocked")?;
    let path_guard = state.active_path.lock().unwrap();
    let path = path_guard.as_ref().ok_or("No active vault path")?;

    session.payload.items = items;
    if let Some(cats) = categories {
        session.payload.categories = cats;
    }
    if let Some(t) = tags {
        session.payload.tags = t;
    }
    if let Some(vn) = vault_name {
        session.payload.vault_name = vn;
    }
    VaultEngine::save_session(session, path)?;
    Ok(())
}

#[tauri::command]
fn check_vault_exists(path: String) -> bool {
    std::path::Path::new(&path).is_file()
}

#[tauri::command]
fn lock_vault(state: State<'_, AppState>) -> Result<(), String> {
    *state.session.lock().unwrap() = None;
    *state.active_path.lock().unwrap() = None;
    Ok(())
}

#[tauri::command]
fn list_items(state: State<'_, AppState>) -> Result<Vec<Item>, String> {
    let session_guard = state.session.lock().unwrap();
    let session = session_guard.as_ref().ok_or("Vault is not unlocked")?;
    Ok(session.payload.items.clone())
}

#[tauri::command]
fn add_item(state: State<'_, AppState>, title: String) -> Result<Item, String> {
    let mut session_guard = state.session.lock().unwrap();
    let session = session_guard.as_mut().ok_or("Vault is not unlocked")?;
    let path_guard = state.active_path.lock().unwrap();
    let path = path_guard.as_ref().ok_or("No active vault path")?;
    let new_item = Item::new(title, None);
    session.payload.items.push(new_item.clone());
    VaultEngine::save_session(session, path)?;
    Ok(new_item)
}

#[tauri::command]
fn minimize_window(window: tauri::Window) -> Result<(), String> {
    window.minimize().map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_maximize_window(window: tauri::Window) -> Result<(), String> {
    if window.is_maximized().map_err(|e| e.to_string())? {
        window.unmaximize().map_err(|e| e.to_string())
    } else {
        window.maximize().map_err(|e| e.to_string())
    }
}

#[tauri::command]
fn close_window(window: tauri::Window) -> Result<(), String> {
    window.close().map_err(|e| e.to_string())
}

#[tauri::command]
fn force_close_window(window: tauri::Window) -> Result<(), String> {
    window.destroy().map_err(|e| e.to_string())
}

#[tauri::command]
fn start_dragging_window(window: tauri::Window) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

#[tauri::command]
fn clear_clipboard() -> Result<(), String> {
    let mut clipboard = arboard::Clipboard::new().map_err(|e| e.to_string())?;
    clipboard.clear().map_err(|e| e.to_string())
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), String> {
    let trimmed = url.trim();
    if !trimmed.starts_with("http://") && !trimmed.starts_with("https://") {
        return Err("Only http:// and https:// URLs can be opened".to_string());
    }
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("rundll32")
            .args(["url.dll,FileProtocolHandler", trimmed])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(trimmed)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(trimmed)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn choose_vault_path(mode: String) -> Result<Option<String>, String> {
    if mode == "create" {
        let file = rfd::FileDialog::new()
            .set_title("Create Haven Vault")
            .add_filter("Haven Vault (*.hvlt)", &["hvlt"])
            .set_file_name("My_Haven_Vault.hvlt")
            .save_file();
        Ok(file.map(|p| p.to_string_lossy().to_string()))
    } else {
        let file = rfd::FileDialog::new()
            .set_title("Open Haven Vault")
            .add_filter("Haven Vault (*.hvlt)", &["hvlt"])
            .pick_file();
        Ok(file.map(|p| p.to_string_lossy().to_string()))
    }
}



fn main() {
    tauri::Builder::default()
        .manage(AppState {
            session: Mutex::new(None),
            active_path: Mutex::new(None),
        })
        .on_window_event(|window, event| {
            use tauri::Emitter;
            match event {
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    let _ = window.emit("close-requested", ());
                    api.prevent_close();
                }
                tauri::WindowEvent::Focused(false) => {
                    let _ = window.emit("window-blurred", ());
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            unlock_vault,
            create_vault,
            get_vault_hint,
            save_vault,
            lock_vault,
            check_vault_exists,
            list_items,
            add_item,
            choose_vault_path,
            minimize_window,
            toggle_maximize_window,
            close_window,
            force_close_window,
            start_dragging_window,
            clear_clipboard,
            open_external_url,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri")
}