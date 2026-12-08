import db from './db.js'


/// 1. Fetches all volunteers for a given project
const addVolunteerToProject = async (userId, projectId) => {
    const query = `
        INSERT INTO public.volunteers (user_id, project_id)
        VALUES ($1, $2)
        RETURNING user_id;
    `;
    // Use parameterized queries to prevent SQL injection
    const queryParams = [userId, projectId];
    // Execute the query and return the newly created volunteer record
    const result = await db.query(query, queryParams);
    return result.rows[0]; // Returns the newly created volunteer record
};

// 2. Removes a volunteer from a project
const removeVolunteerFromProject = async (userId, projectId) => {
    const query = `
        DELETE FROM public.volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;
    const queryParams = [userId, projectId];
    // Execute the query to remove the volunteer record
    await db.query(query, queryParams);
};

// 3. Checks if a user is volunteering for a specific project
const isUserVolunteeringForProject = async (userId, projectId) => {
    const query = `
        SELECT *
        FROM public.volunteers
        WHERE user_id = $1 AND project_id = $2;
    `;
    const queryParams = [userId, projectId];
    // Execute the query to check if the user is volunteering for the project
    const result = await db.query(query, queryParams);
    return result.rows.length > 0; // Returns true if the user is volunteering for the project, false otherwise
};

// 4. Retrieves all projects a user is volunteering for
const getVolunteeredProjectsByUserId = async (userId) => {
    const query = `
        SELECT p.project_id, p.title, p.description, p.date, p.location, o.name AS organization_name
        FROM service_projects p
        JOIN public.volunteers v ON p.project_id = v.project_id
        JOIN organization o ON p.organization_id = o.organization_id
        WHERE v.user_id = $1
        ORDER BY p.date ASC;
    `;
    const result = await db.query(query, [userId]);
    return result.rows;
};



export { addVolunteerToProject, removeVolunteerFromProject, isUserVolunteeringForProject, getVolunteeredProjectsByUserId };