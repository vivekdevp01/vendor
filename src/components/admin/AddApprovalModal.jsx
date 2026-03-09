import React from "react";

const AddApprovalModal = ({
  newApprover,
  setNewApprover,
  handleSubmit,
  setShowForm,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="p-8 bg-white border border-gray-300 rounded-xl shadow-lg max-w-4xl w-full">
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              value={newApprover.name}
              onChange={(e) =>
                setNewApprover({ ...newApprover, name: e.target.value })
              }
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              value={newApprover.email}
              onChange={(e) =>
                setNewApprover({ ...newApprover, email: e.target.value })
              }
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              type="tel"
              value={newApprover.phoneNumber}
              onChange={(e) =>
                setNewApprover({
                  ...newApprover,
                  phoneNumber: e.target.value,
                })
              }
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Approval Level
            </label>
            <input
              type="number"
              min="1"
              value={newApprover.level}
              onChange={(e) =>
                setNewApprover({
                  ...newApprover,
                  level: parseInt(e.target.value),
                })
              }
              className="mt-1 block w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all duration-300"
              required
            />
            <p className="mt-1 text-sm text-gray-500">
              Each level can have only one approver.
            </p>
          </div>
          <div className="md:col-span-2 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 cursor-pointer hover:bg-gray-100 transition-all duration-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow"
            >
              Create Approver
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddApprovalModal;
