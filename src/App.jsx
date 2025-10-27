import React, { useState, useEffect, useCallback } from 'react';
import { Mail, Briefcase, MapPin, DollarSign, User, PlusCircle, LayoutDashboard, CheckCircle, XCircle } from 'lucide-react';

/**
 * The main application component that manages state, routing, and all UI components.
 * All logic and components are contained within this single file as per the instructions.
 */
const App = () => {
    // --- State Management and Routing ---
    const [currentPage, setCurrentPage] = useState('home');
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState({ show: false, message: '', type: 'success' }); // State for custom notifications
    
    // Form state for new employee entry
    const [formData, setFormData] = useState({
        name: '',
        designation: '',
        location: '',
        salary: ''
    });

    const API_URL = 'http://localhost:5000/api/matches';
    
    // Handle form input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // --- Utility Function: Show Notification (Replaces alert) ---
    const showNotification = useCallback((message, type = 'success') => {
        setNotification({ show: true, message, type });
        // Auto-dismiss after 3 seconds
        setTimeout(() => {
            setNotification({ show: false, message: '', type: 'success' });
        }, 3000);
    }, []);

    // --- Data Fetching Effect (Dashboard Data) ---
    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setLoading(true);
                const response = await fetch(API_URL);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                setEmployees(data);
            } catch (e) {
                console.error("Failed to fetch employees:", e);
                setError("Could not load employee data. Please try again later.");
                showNotification("Error loading data.", 'error');
            } finally {
                setLoading(false);
            }
        };

        if (currentPage === 'home') {
            fetchEmployees();
            // Set up polling to refresh data every minute
            const interval = setInterval(fetchEmployees, 60000);
            return () => clearInterval(interval);
        }
    }, [currentPage, showNotification]);

    // --- Form Handlers ---
    // Wrapped in useCallback for function stability to ensure controlled inputs update correctly.
    const handleFormChange = useCallback((e) => {
        const { name, value } = e.target;
        
        // This functional update is crucial: it ensures the new character (value) 
        // is merged with the previous state (...prev), preventing the "one-letter" bug.
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }, []); // Empty dependency array as setFormData is stable

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        
        // Simple client-side validation
        if (!formData.name || !formData.designation || !formData.location || !formData.salary) {
            console.error("All fields must be filled out.");
            showNotification("Please fill out all fields before submitting.", 'error');
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...formData,
                    id: Date.now().toString(), // Generate a unique ID
                    salary: Number(formData.salary) // Ensure salary is a number
                })
            });

            if (!response.ok) {
                throw new Error('Failed to submit employee data');
            }

            const result = await response.json();
            showNotification(`Employee ${result.name} successfully added!`, 'success');
            
            // Clear the form and navigate back to the home dashboard
            setFormData({
                name: '',
                designation: '',
                location: '',
                salary: ''
            });
            setCurrentPage('home');
        } catch (error) {
            console.error('Error submitting employee:', error);
            showNotification('Failed to add employee. Please try again.', 'error');
        }
    };
    
    // --- Custom Notification Component ---
    const Notification = ({ message, type }) => {
        if (!notification.show) return null;

        const baseClasses = "fixed bottom-4 right-4 p-4 rounded-xl shadow-2xl flex items-center transition-opacity duration-300 z-50";
        let colorClasses = '';
        let Icon = CheckCircle;

        if (type === 'success') {
            colorClasses = 'bg-green-600 text-white';
            Icon = CheckCircle;
        } else if (type === 'error') {
            colorClasses = 'bg-red-600 text-white';
            Icon = XCircle;
        }

        return (
            <div className={`${baseClasses} ${colorClasses}`}>
                <Icon className="w-5 h-5 mr-3" />
                <p className="font-medium">{message}</p>
            </div>
        );
    };



    // --- Dashboard View Component ---
    const Dashboard = () => {
        if (loading) {
            return (
                <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading employee list...</p>
                </div>
            );
        }

        if (error) {
            return <div className="text-center p-8 text-red-600 bg-red-100 rounded-lg border border-red-300 mx-auto max-w-lg">{error}</div>;
        }

        if (employees.length === 0) {
            return <div className="text-center p-8 text-gray-500">No employees found.</div>;
        }

        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {employees.map((employee) => (
                    <div 
                        key={employee._id} 
                        className="bg-white p-6 rounded-xl shadow-xl transition duration-300 hover:shadow-2xl border-t-4 border-indigo-500"
                    >
                        <div className="flex items-center justify-between mb-4 border-b pb-2">
                            <h3 className="text-xl font-bold text-gray-800 truncate">{employee.name}</h3>
                        </div>
                        <p className="text-sm text-gray-600 flex items-center mb-2">
                            <Briefcase className="w-4 h-4 mr-2 text-indigo-500" /> 
                            {employee.designation}
                        </p>
                        <p className="text-sm text-gray-600 flex items-center mb-2">
                            <MapPin className="w-4 h-4 mr-2 text-indigo-500" /> 
                            {employee.location}
                        </p>
                        <p className="text-sm text-gray-600 flex items-center">
                            <DollarSign className="w-4 h-4 mr-2 text-indigo-500" /> 
                            $ {employee.salary.toLocaleString()} / year
                        </p>
                    </div>
                ))}
            </div>
        );
    };

    // --- Employee Form Component ---
    const EmployeeForm = () => {
        // Typing logic (useRef and useEffect) removed entirely for manual typing.

        return (
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-2xl border-t-4 border-indigo-600">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-6 text-center">Register New Employee</h2>
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    
                    {/* Name Field */}
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700 flex items-center mb-1">
                            <User className="w-4 h-4 mr-2 text-indigo-500" /> Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            id="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="e.g., Jane Doe"
                            required
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                        />
                    </div>

                    {/* Designation Field */}
                    <div>
                        <label htmlFor="designation" className="block text-sm font-medium text-gray-700 flex items-center mb-1">
                            <Briefcase className="w-4 h-4 mr-2 text-indigo-500" /> Designation
                        </label>
                        <input
                            type="text"
                            name="designation"
                            id="designation"
                            value={formData.designation}
                            onChange={handleInputChange}
                            placeholder="e.g., Senior Designer"
                            required
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                        />
                    </div>

                    {/* Location Field */}
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-gray-700 flex items-center mb-1">
                            <MapPin className="w-4 h-4 mr-2 text-indigo-500" /> Location
                        </label>
                        <input
                            type="text"
                            name="location"
                            id="location"
                            value={formData.location}
                            onChange={handleInputChange}
                            placeholder="e.g., New York, USA"
                            required
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                        />
                    </div>

                    {/* Salary Field */}
                    <div>
                        <label htmlFor="salary" className="block text-sm font-medium text-gray-700 flex items-center mb-1">
                            <DollarSign className="w-4 h-4 mr-2 text-indigo-500" /> Salary (Annual)
                        </label>
                        <input
                            type="number"
                            name="salary"
                            id="salary"
                            value={formData.salary}
                            onChange={handleInputChange}
                            placeholder="e.g., 75000"
                            required
                            min="0"
                            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-lg font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-300 transform hover:scale-[1.01]"
                    >
                        Add Employee
                    </button>
                </form>
            </div>
        );
    };

    // --- Main Render Logic ---
    return (
        <div className="min-h-screen bg-gray-50 font-sans antialiased flex">
            {/* Sidebar */}
            <div className="w-64 bg-gray-800 min-h-screen flex flex-col fixed">
                {/* Logo Section */}
                <div className="p-4 text-xl font-bold text-white tracking-wider flex items-center border-b border-gray-700">
                    <LayoutDashboard className="w-6 h-6 mr-2 text-indigo-400" />
                    Employee Dash
                </div>
                {/* Navigation Links */}
                <nav className="flex-1 p-4 space-y-2">
                    <button
                        onClick={() => {
                            setFormData({ name: '', designation: '', location: '', salary: '' });
                            setCurrentPage('home');
                        }}
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition duration-150 flex items-center ${
                            currentPage === 'home'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
                    </button>
                    <button
                        onClick={() => setCurrentPage('form')}
                        className={`w-full px-4 py-3 rounded-lg text-sm font-medium transition duration-150 flex items-center ${
                            currentPage === 'form'
                                ? 'bg-indigo-600 text-white shadow-md'
                                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <PlusCircle className="w-5 h-5 mr-3" /> Add Employee
                    </button>
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 ml-64">
                <main className="p-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-8">
                        {currentPage === 'home' ? 'Employee Dashboard' : 'Employee Registration'}
                    </h1>
                    {currentPage === 'home' ? <Dashboard /> : <EmployeeForm />}
                </main>
            </div>

            {/* Display Notification */}
            <Notification message={notification.message} type={notification.type} />
        </div>
    );
};

export default App;
