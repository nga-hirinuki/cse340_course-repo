import db from './db.js'
import bcrypt from 'bcrypt';


// Create a new user in the database with the provided name, email, and password hash.
const createUser = async (name, email, passwordHash) => {
    const default_role = 'user'; // Default role for new users`

    // SQL query to insert a new user into the users table with a default role
    const query = `
        INSERT INTO public.users (name, email, password_hash, role_id)
        VALUES ($1, $2, $3, (SELECT role_id FROM roles WHERE role_name = $4))
        RETURNING user_id;
    `;
    // Use parameterized queries to prevent SQL injection
    const queryParams = [name, email, passwordHash, default_role];

    // Execute the query and return the newly created user's ID
    const result = await db.query(query, queryParams);

    // Check if the user was created successfully
    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }
    // Log the new user's ID if SQL logging is enabled
    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }
    // Return the newly created user's ID
    return result.rows[0].user_id;
};


// Find a user in the database by their email address.
const findUserByEmail = async (email) => {
    // SQL query to select a user from the users table based on their email address
    const query = `
    SELECT u.user_id, u.email, u.password_hash, r.role_name 
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    WHERE u.email = $1
    `;

    // Use parameterized queries to prevent SQL injection
    const queryParams = [email];

    // Execute the query and return the user object if found
    const result = await db.query(query, queryParams);

    // If no user is found, return null
    if (result.rows.length === 0) {
        return null; // User not found
    }
    // Return the user object if found
    return result.rows[0]; 
};

// Verify if the provided password matches the stored password hash for a user.
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

// Authenticate a user by their email and password.
const authenticateUser = async (email, password) => {
    //Use findUserByEmail to get the user.
    const user = await findUserByEmail(email);  
  
    //If no user is found, return null.
    if (!user) {
        return null;
    }

    //Use verifyPassword to check if the password is correct.
    const isPasswordValid = await verifyPassword(password, user.password_hash);

    //If the password is correct, remove the password_hash from the user object and return the user object. If not, return null.
    if (isPasswordValid) {
        delete user.password_hash;
        return user;
    } else {
        return null;
    }
};

const getAllUsers = async () => {
    const query = `
        SELECT u.user_id, u.name, u.email, r.role_name
        FROM users u
        JOIN roles r ON u.role_id = r.role_id
        ORDER BY u.user_id;
    `;

    const result = await db.query(query);
    return result.rows;
};


export { createUser, authenticateUser, getAllUsers };
