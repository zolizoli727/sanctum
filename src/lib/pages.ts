// Keeps track of which full-screen page is showing, so transitions and effects have something to hook onto.
//
//   <html data-page="about">          the id of the page in view (read it from CSS: html[data-page="about"] ...)
//   .page.is-active                    the page in view (use it for entrance animations, parallax and so on)
//   nav a[aria-current="true"]         the nav link of the page in view
//   document "page-change" event       { id, index, previous, direction }, fired once each time the page changes
//                                      (previous is -1 for the first page; direction is 1 going down, -1 going up)
//
// Native CSS scroll snapping (pages.css) does the paging; this only watches it.

export const PAGE_CHANGE_EVENT = "page-change";

export function setupPages() {
    const pages = [...document.querySelectorAll<HTMLElement>(".page")];
    if (pages.length === 0) return;

    // nav links that point at a page of this same document: "/#about" -> "about"; a link with no hash means the first page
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

        // keep the address in step with the page, without adding history entries or jumping the scroll
        history.replaceState(null, "", location.pathname + location.search + (index === 0 ? "" : `#${id}`)); // (the query, e.g. ?v=, is kept)

        document.dispatchEvent(
            new CustomEvent(PAGE_CHANGE_EVENT, {
                detail: { id, index, previous, direction: previous < index ? 1 : -1 },
            }),
        );
    };

    // a page counts as "in view" once most of it is on screen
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
