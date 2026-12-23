// Highlights the current page in the navigation. Visual only.
document.querySelectorAll('.main-nav a').forEach((link) => {
    const path = location.pathname;
    const href = link.getAttribute('href');
    if (path === href || (href === '/registrar/students' && path.startsWith(href + '/'))) {
        link.setAttribute('aria-current', 'page');
    }
});
