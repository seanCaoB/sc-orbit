use axum::{Router, routing::get, http::header};
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new()
        .route("/api/opportunities", get(async || {
            ([(header::CONTENT_TYPE, "application/json")], include_str!("data.json"))
        }))
        .fallback_service(ServeDir::new("dist"));
    let port = std::env::var("PORT").unwrap_or_else(|_| "8080".into());
    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}")).await?;
    axum::serve(listener, app).await
}
