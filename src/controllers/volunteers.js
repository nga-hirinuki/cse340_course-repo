import {
    addVolunteerToProject,
    removeVolunteerFromProject,
    isUserVolunteeringForProject,
    getVolunteeredProjectsByUserId
} from '../models/volunteers.js';



// Show the volunteer form for a specific project
const determineVolunteerAction = async (req, res) => {
    // Extract the user ID from the session and the project ID from the request parameters
    const userId = req.session.user.id;
    const projectId = req.params.projectId;

    // Check if the user is already volunteering for the project
    try {
        // Check if the user is already volunteering for the project
        const isVolunteering = await isUserVolunteeringForProject(userId, projectId);

        if (isVolunteering) {
            // If the user is already volunteering, remove them from the project
            await removeVolunteerFromProject(userId, projectId);
            req.flash('success', 'You have been removed from this project.');
        } else {
            // If the user is not volunteering, add them to the project
            await addVolunteerToProject(userId, projectId);
            req.flash('success', 'You have successfully volunteered for this project.');
        }

        // Redirect back to the dashboard after the action is completed
        res.redirect('/dashboard');

    } catch (error) {
        console.error('Error determining volunteer action:', error);
        req.flash('error', 'There was an error processing your request. Please try again.');
        res.redirect('/dashboard');
    }
};

const showMyVolunteeredProjectsPage = async (req, res) => {
    const userId = req.session.user.id; // Double-check if your session uses .user_id or .id!

    try {
        const projects = await getVolunteeredProjectsByUserId(userId);

        res.render('dashboard', {
            title: 'Dashboard',
            name: req.session.user.name,
            user: req.session.user,
            projects
        });
    } catch (error) {
        console.error('Error fetching volunteered projects:', error);
        req.flash('error', 'There was an error fetching your volunteered projects.');
        res.redirect('/');
    }
};

// Show the volunteer form for a specific project
const showVolunteerForm = async (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.session.user.id; // Fixed: matches `id` set in processLoginForm

    try {
        // 1. Check if the user is already volunteering for this project
        const isVolunteering = await isUserVolunteeringForProject(userId, projectId);

        // 2. Fetch the user's current volunteered projects so dashboard.ejs renders cleanly
        const projects = await getVolunteeredProjectsByUserId(userId);

        // 3. Render 'dashboard' (which now includes 'volunteer-form' when projectId is passed)
        res.render('dashboard', {
            title: 'Dashboard',
            projectId,
            isVolunteering,
            projects,
            user: req.session.user
        });

    } catch (error) {
        console.error('Error showing volunteer form:', error);
        req.flash('error', 'There was an error processing your request. Please try again.');
        res.redirect('/dashboard');
    }
};

export { showVolunteerForm, determineVolunteerAction, showMyVolunteeredProjectsPage };