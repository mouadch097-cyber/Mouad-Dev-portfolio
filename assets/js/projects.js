// ======================================
// Projects Page Filtering, Search & Back To Top
// Mouad.Dev
// ======================================

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchProject");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll("#projects .project-card");
    const emptyState = document.getElementById("projectsEmptyState");

    let activeFilter = "all";

    function applyProjectFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        let visibleCount = 0;

        cards.forEach(card => {
            const matchesCategory = activeFilter === "all" || card.classList.contains(activeFilter);
            const matchesSearch = !query || card.textContent.toLowerCase().includes(query);

            if (matchesCategory && matchesSearch) {
                card.style.display = "block";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        if (emptyState) {
            emptyState.style.display = visibleCount === 0 ? "block" : "none";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyProjectFilters);
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");
            activeFilter = button.dataset.filter || "all";
            applyProjectFilters();
        });
    });

    const backTop = document.getElementById("backTop");
    if (backTop) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 360) {
                backTop.style.opacity = "1";
                backTop.style.pointerEvents = "auto";
            } else {
                backTop.style.opacity = "0";
                backTop.style.pointerEvents = "none";
            }
        });

        backTop.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }
});
