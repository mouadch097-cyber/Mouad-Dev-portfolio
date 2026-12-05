// ==========================================
// Mouad.Dev — Interactive Catalog JS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("catalogSearch");
    const filterButtons = document.querySelectorAll(".catalog-filter-btn");
    const items = document.querySelectorAll(".catalog-item");
    const servicesSection = document.getElementById("catalogServices");
    const projectsSection = document.getElementById("catalogProjects");
    const emptyState = document.getElementById("catalogEmptyState");
    const printBtn = document.getElementById("printCatalogBtn");

    let activeFilter = "all";

    function applyCatalogFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        let visibleServices = 0;
        let visibleProjects = 0;

        items.forEach((item) => {
            const cat = item.dataset.category || "";
            const matchesCat = activeFilter === "all" || cat === activeFilter;
            const matchesQuery = !query || item.textContent.toLowerCase().includes(query);
            const show = matchesCat && matchesQuery;

            item.style.display = show ? "" : "none";
            if (show) {
                if (cat === "project") visibleProjects++;
                else visibleServices++;
            }
        });

        if (servicesSection) {
            servicesSection.style.display = visibleServices > 0 ? "" : "none";
        }
        if (projectsSection) {
            projectsSection.style.display = visibleProjects > 0 ? "" : "none";
        }
        if (emptyState) {
            emptyState.style.display = visibleServices + visibleProjects === 0 ? "block" : "none";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyCatalogFilters);
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.dataset.filter || "all";
            applyCatalogFilters();
        });
    });

    if (printBtn) {
        printBtn.addEventListener("click", () => {
            window.print();
        });
    }
});
