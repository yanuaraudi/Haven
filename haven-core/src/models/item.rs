use serde::{Deserialize, Serialize};
use uuid::Uuid;
use zeroize::Zeroize;
use crate::models::field::{Field, FieldType};

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct Item {
    pub id: Uuid,
    pub title: String,
    #[serde(default)]
    pub type_id: Option<String>,
    pub category_id: Option<Uuid>,
    pub tag_ids: Vec<Uuid>,
    pub fields: Vec<Field>,
    pub is_favorite: bool,
    pub is_archived: bool,
    pub created_at: i64,
    pub updated_at: i64,
}



impl Item {
    pub fn new(title: String, category_id: Option<Uuid>) -> Self {
        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs() as i64;

        Item {
            id: Uuid::new_v4(),
            title,
            type_id: None,
            category_id,
            tag_ids: Vec::new(),
            fields: Vec::new(),
            is_favorite: false,
            is_archived: false,
            created_at: now,
            updated_at: now,
        }
    }

    pub fn zeroize_fields(&mut self) {
        self.title.zeroize();
        if let Some(ref mut t) = self.type_id {
            t.zeroize();
        }
        self.type_id = None;
        for field in &mut self.fields {
            field.name.zeroize();
            field.value.zeroize();
            if let FieldType::Custom(custom) = &mut field.field_type {
                custom.zeroize();
            }
        }
        self.fields.clear();
    }
}
