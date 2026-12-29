









export const PAGE_CHANGE_EVENT = "page-change";

export function setupPages() {
    const pages = [...document.querySelectorAll<HTMLElement>(".page")];
    if (pages.length === 0) return;

    
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".site-nav a")]
        .filter((link) => link.pathname === location.pathname)
        .map((link) => ({ link, id: link.hash ? link.hash.slice(1) : pages[0].id }));

    let current = -1;

    const activate = (index: number) => {
        if (index === current) return;
        const previous = current;
        current = index;
        const id = pages[index].id;

        pages.forEach((page, i) => page.classList.toggle("is-active", i === index));
        document.documentElement.dataset.page = id;
        links.forEach(({ link, id: linkId }) => {
            if (linkId === id) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
        });

        
        history.replaceState(null, "", location.pathname + location.search + (index === 0 ? "" : `#${id}`)); 

        document.dispatchEvent(
            new CustomEvent(PAGE_CHANGE_EVENT, {
                detail: { id, index, previous, direction: previous < index ? 1 : -1 },
            }),
        );
    };

    
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) activate(pages.indexOf(entry.target as HTMLElement));
            });
        },
        { threshold: 0.6 },
    );
    pages.forEach((page) => observer.observe(page));
}
