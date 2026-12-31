import User from "../models/user.model.js";

export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id; // Ensure req.user is defined
        console.log(loggedInUserId);
        const filterUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");

        res.set("Cache-Control", "no-store");
        res.status(200).json(filterUsers); // Use 200 for successful retrieval
    } catch (error) {
        console.error("Error fetching users for sidebar:", error); // More descriptive error logging
        res.status(500).json({ error: "Internal server error" }); // Send a response on error
    }
};

