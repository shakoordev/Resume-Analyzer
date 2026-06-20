import React from 'react';

const Dashboard = () => {
    return (
        <div className="p-8">
            <h2 className="text-2xl font-bold mb-4">Your Dashboard</h2>
            <p>Welcome back! You have 3 new matching jobs today.</p>
            {/* JobCards will go here */}
        </div>
    );
};

export default Dashboard;
