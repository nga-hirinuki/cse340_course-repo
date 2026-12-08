import bcrypt from 'bcrypt';
import { createUser, authenticateUser, getAllUsers } from '../models/users.js';
import { getVolunteeredProjectsByUserId } from '../models/volunteers.js';




// Show the registration form ===================================================================
const showRegistrationForm = (req, res) => {
    const title = 'User Registration';
    res.render('register', { title: 'Register' });
};

const processRegistrationForm = async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Hash the password before storing it 
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);
        // Create the user in the database
        const userId = await createUser(name, email, passwordHash);

        // Redirect to the home page after successful registration
        req.flash('success', 'Registration successful! You can now log in.');
        res.redirect('/login');
    } catch (error) {
        console.error('Error creating user:', error);
        req.flash('error', 'There was an error during registration. Please try again.');
        res.redirect('/register');
    }
};
// Show the login form ===================================================================
const showLoginForm = (req, res) => {
    // Render the login form view
    res.render('login', { title: 'Login' });
};
// Process the login form submission
const processLoginForm = async (req, res) => {
    // Extract email and password from the request body
    const { email, password } = req.body;
    // Authenticate the user using the provided email and password
    try {
        // Call the authenticateUser function to verify credentials
        const user = await authenticateUser(email, password);

        if (user) {
            // Store on req.session.user so app.js and processLogout recognize it
            req.session.user = {
                id: user.id || user.user_id,                
                name: user.name,
                email: user.email,
                role: user.role_name
            };

            req.flash('success', 'Login successful!');
            req.session.save((err) => {
                if (err) {
                    console.error('Error saving session:', err);
                    return res.redirect('/login');
                }
                // Redirect to the home page after successful login
                res.redirect('/dashboard');
            });

        } else {
            // If authentication fails (the function returns null), redirect back to the login page with an error message
            req.flash('error', 'Invalid email or password.');
            res.redirect('/login');
        }
        // Handle any errors that occur during the authentication process
    } catch (error) {
        console.error('Error during login:', error);
        req.flash('error', 'There was an error during login. Please try again.');
        res.redirect('/login');
    }
};

const processLogout = async (req, res) => {
    if (req.session.user) {
        delete req.session.user;
    }
    req.flash('success', 'Logout successful!');
    res.redirect('/login');
}

const requireLogin = (req, res, next) => {
    if (!req.session.user || !req.session.user.id) {
        req.flash('error', 'You must be logged in to access this page.');
        return res.redirect('/login');
    }
    next();
};

const showDashboard = async (req, res) => {
    const userId = req.session.user.user_id || req.session.user.id;

    // Fetch the projects this user has volunteered for
    const projects = await getVolunteeredProjectsByUserId(userId);

    res.render('dashboard', {
        title: 'Dashboard',
        user: req.session.user,
        projects // <-- Add this so dashboard.ejs can read it!
    });
};

/**
 * Middleware factory to require specific role for route access
 * Returns middleware that checks if user has the required role
 * 
 * @param {string} role - The role name required (e.g., 'admin', 'user')
 * @returns {Function} Express middleware function
 */

const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.session.user || !req.session.user.role) {
            req.flash('error', 'You must be logged in to access this page.');
            return res.redirect('/login');
        }
        if (req.session.user.role !== role) {
            req.flash('error', 'You do not have permission to access this page.');
            return res.redirect('/');
        }
        // User has required role, continue
        next();
    };
};


// Show the users page ===================================================================

const showUsersPage = async (req, res) => {

    try {
        // Fetch all users from the database
        const users = await getAllUsers();
        // Render the users page with the fetched users
        res.render('users', { title: 'Registered Users', user: req.session.user, users });


        // Handle any errors that occur during the process
    } catch (error) {
        console.error('Error fetching users:', error);
        req.flash('error', 'There was an error fetching users. Please try again.');
        // Redirect to the home page in case of error
        res.redirect('/dashboard');
    }
};


export { showRegistrationForm, processRegistrationForm, showLoginForm, processLoginForm, processLogout, requireLogin, showDashboard, requireRole, showUsersPage };