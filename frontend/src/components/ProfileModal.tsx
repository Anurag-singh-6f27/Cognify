export default function ProfileModal({ onClose }: { onClose: () => void }) {
  const email = "student@test.com"; // 🔁 later from backend

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
        
        <h2 className="text-xl font-bold mb-4">Profile</h2>

        <p><strong>Name:</strong> John Doe</p>
        <p><strong>Email:</strong> {email}</p>
        <p><strong>Role:</strong> Student</p>

        <button
          onClick={onClose}
          className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg"
        >
          Close
        </button>
      </div>
    </div>
  );
}