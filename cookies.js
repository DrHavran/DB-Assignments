const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 * 100; // 100 years ("forever")

export function isCompleted(id) {
    return document.cookie
        .split("; ")
        .includes(`assignment_${id}=1`);
}

export function setCompleted(id, completed) {
    if (completed) {
        document.cookie = `assignment_${id}=1; max-age=${COOKIE_MAX_AGE}; path=/`;
    } else {
        document.cookie = `assignment_${id}=; max-age=0; path=/`;
    }
}