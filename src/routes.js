import express from 'express';

import { showProjectDetailsPage, showUpcomingProjectsPage,showNewProjectForm, processNewProjectForm, 
        projectValidation, showEditProjectForm, processEditProjectForm  } from './controllers/projects.js';
import { showHomePage,  } from './controllers/index.js';
import { showOrganizationsPage, showOrganizationDetailsPage, showNewOrganizationForm, 
        processNewOrganizationForm, organizationValidation, showEditOrganizationForm, processEditOrganizationForm} from './controllers/organizations.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, categoryValidation, showNewCategoryForm, 
        processNewCategoryForm, showEditCategoryForm, processEditCategoryForm} from './controllers/categories.js';
import { testErrorPage } from './controllers/errors.js';
import {showRegistrationForm, processRegistrationForm, showLoginForm, processLoginForm, processLogout, requireLogin, showDashboard, requireRole, showUsersPage} from './controllers/user.js';
import { showVolunteerForm, determineVolunteerAction, showMyVolunteeredProjectsPage } from './controllers/volunteers.js';




const router = express.Router();


// homepage
router.get('/', showHomePage);

// organization
router.get('/organizations', showOrganizationsPage);
router.get('/organization-details/:id', showOrganizationDetailsPage);
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm); // Only admin can access new organization form
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm); // Route to handle new organization form submission
router.get('/edit-organization/:id', requireRole('admin'), showEditOrganizationForm); // Only admin can access edit organization form
router.post('/edit-organization/:id', requireRole('admin'), organizationValidation, processEditOrganizationForm); // Only admin can submit edits

// projects
router.get('/projects', showUpcomingProjectsPage);
router.get('/project-details/:id', showProjectDetailsPage);
router.get('/new-project', requireRole('admin'), showNewProjectForm); // Only admin can access new project form
router.post('/new-project', requireRole('admin'), projectValidation, processNewProjectForm); // Only admin can submit new project form
router.get('/edit-project/:id', requireRole('admin'), showEditProjectForm); // Only admin can access edit project form
router.post('/edit-project/:id', requireRole('admin'), projectValidation, processEditProjectForm); // Only admin can submit edits

// categories
router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);
router.get('/assign-categories/:projectId', requireRole('admin'), showAssignCategoriesForm);
router.post('/assign-categories/:projectId', requireRole('admin'), processAssignCategoriesForm);
router.get('/new-category', requireRole('admin'), showNewCategoryForm); // Only admin can access new category form
router.post('/new-category', requireRole('admin'), categoryValidation, processNewCategoryForm); // Only admin can submit new category form
router.get('/edit-category/:id', requireRole('admin'), showEditCategoryForm); // Only admin can access edit category form
router.post('/edit-category/:id', requireRole('admin'), categoryValidation, processEditCategoryForm); // Only admin can submit edits

// user registration
router.get('/register', showRegistrationForm);
router.post('/register', processRegistrationForm);
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout); // Only admin can access logout
router.get('/dashboard', requireLogin, showDashboard);
router.get('/users', requireRole('admin'), showUsersPage); // Only admin can access users page

// volunteer routes
router.get('/volunteer/:projectId', requireLogin, showVolunteerForm);
// Show the user's dashboard with their volunteered projects
router.get('/dashboard', requireLogin, showMyVolunteeredProjectsPage);
// Handle adding or removing a project from the user's dashboard
router.post('/volunteer/:projectId', requireLogin, determineVolunteerAction);


        // error-handling routes
router.get('/test-error', testErrorPage);


export default router;