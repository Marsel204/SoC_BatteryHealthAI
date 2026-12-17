from pathlib import Path


def test_presentation_cover_has_no_install_or_offline_ui():
    page = Path(__file__).resolve().parents[3] / "Web/Presentation/index.html"
    cover = page.read_text(encoding="utf-8").split("</section>", 1)[0]
    assert cover.count("<button") == 3
    assert "installApp" not in cover
    assert "offlineState" not in cover
