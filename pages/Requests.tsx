import React from 'react';

const Requests: React.FC = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-brand-black">My Requests</h2>
      <div className="bg-white shadow rounded-lg p-6">
        <p className="text-gray-500">View and manage your service requests here.</p>
      </div>
    </div>
  );
};

export default Requests;