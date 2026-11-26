export const sortCoursesByDisplayOrder = (courses = []) => {
    return [...courses].sort((a, b) => {
        const orderA = a.displayOrder ?? Number.MAX_SAFE_INTEGER;
        const orderB = b.displayOrder ?? Number.MAX_SAFE_INTEGER;

        if (orderA !== orderB) {
            return orderA - orderB;
        }

        return Number(a.id) - Number(b.id);
    });
};