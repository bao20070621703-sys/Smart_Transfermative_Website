import base64
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="Swiftly Convert App",
    page_icon="📄",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Remove default Streamlit chrome and padding so the web app fills the viewport cleanly
st.markdown(
    """
    <style>
      #MainMenu, header, footer, [data-testid="stToolbar"], [data-testid="stDecoration"], [data-testid="stStatusWidget"] {
        display: none !important;
      }
      .stApp, [data-testid="stAppViewContainer"], .main, .block-container {
        margin: 0 !important;
        padding: 0 !important;
        max-width: 100% !important;
        overflow: hidden !important;
      }
      iframe[title="streamlit_components_v1.html"], iframe {
        display: block !important;
        width: 100vw !important;
        height: 100vh !important;
        height: 100dvh !important;
        border: none !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_data(show_spinner=False)
def load_bundled_html() -> str:
    root = Path(__file__).resolve().parent
    html = (root / "index.html").read_text(encoding="utf-8")

    # Inline local stylesheet and modular JS for Streamlit's sandboxed srcdoc iframe
    css_path = root / "styles.css"
    if css_path.exists():
        css = css_path.read_text(encoding="utf-8")
        html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>\n{css}\n</style>")

    for script_name in ("i18n.js", "app.js"):
        sp = root / script_name
        if sp.exists():
            js = sp.read_text(encoding="utf-8").replace("</script>", "<\\/script>")
            html = html.replace(
                f'<script src="{script_name}"></script>',
                f"<script>\n{js}\n</script>",
            )

    # Inline 4K WebP theme backgrounds as data URIs
    bg_dir = root / "assets" / "backgrounds"
    for filename in ("default-4k.webp", "dark-4k.webp", "hot-4k.webp", "cool-4k.webp"):
        rel_path = f"assets/backgrounds/{filename}"
        file_path = bg_dir / filename
        if file_path.exists() and rel_path in html:
            b64 = base64.b64encode(file_path.read_bytes()).decode("ascii")
            html = html.replace(rel_path, f"data:image/webp;base64,{b64}")

    return html


components.html(load_bundled_html(), height=1000, scrolling=True)
