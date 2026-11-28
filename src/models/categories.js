import db from './db.js'

/**
 * 1. Fetches raw project details (without organization context)
 */
const getAllCategories = async () => {
    const query = `
        SELECT category_id, category_name
        FROM public.categories;
    `;

    const result = await db.query(query);
    return result.rows;
}

//Retrieve a single category by its ID.
const getCategoryById = async (id) => {
    const query = `
        SELECT category_id, category_name
        FROM public.categories
        WHERE category_id = $1;
    `;

    const result = await db.query(query, [id]);
    return result.rows[0]; // Returns single category object
}

//Retrieve all categories for a given service project.
const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT c.category_id, c.category_name
        FROM public.categories c
        JOIN public.service_projects_categories pc ON c.category_id = pc.category_id
        WHERE pc.project_id = $1;
    `;

    const result = await db.query(query, [projectId]);
    return result.rows; // Returns array of category objects
}

//Retrieve all service projects for a given category.
const getCategoryDetails = async (categoryId) => {
    const query = `
        SELECT 
            c.category_id,
            c.category_name,
            sp.*
        FROM public.categories c
        LEFT JOIN public.service_projects_categories spc 
            ON c.category_id = spc.category_id
        LEFT JOIN public.service_projects sp 
            ON spc.project_id = sp.project_id
        WHERE c.category_id = $1
        ORDER BY sp.project_id;
    `;
    const result = await db.query(query, [categoryId]);
    return result.rows;
};

const assignCategoryToProject = async (categoryId, projectId) => {
    const query = `
        INSERT INTO public.service_projects_categories (category_id, project_id)
        VALUES ($1, $2);
    `;

    await db.query(query, [categoryId, projectId]);
}

const updateCategoryAssignments = async (projectId, categoryIds) => {
    const deleteQuery = `
        DELETE FROM public.service_projects_categories
        WHERE project_id = $1;
    `;
    await db.query(deleteQuery, [projectId]);

    for (const categoryId of categoryIds) {
        await assignCategoryToProject(categoryId, projectId);
    }
}


// create category and update category

const createCategory = async (name) => {
    const query = `
      INSERT INTO categories (category_name)
      VALUES ($1)
      RETURNING category_id;
    `;

    const queryParams = [name];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create category');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new category with ID:', result.rows[0].category_id);
    }

    return result.rows[0].category_id;
}

const updateCategory = async (categoryId, name) => {
    
    const query = `
        UPDATE categories
        SET category_name = $1
        WHERE category_id = $2
        RETURNING category_id;
    `;

    const queryParams = [name, categoryId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
    throw new Error('Failed to update category');
}

return result.rows[0].category_id;

}



export { getAllCategories, getCategoryById, getCategoriesByProjectId, getCategoryDetails, updateCategoryAssignments, createCategory, updateCategory };
