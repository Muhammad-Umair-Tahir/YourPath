import ProfileInfoItem from "./ProfileInfoItem";

interface ProfileInfoCardProps {
    userName: string;
    email: string;
    onEditName: () => void;
    onEditEmail: () => void;
}

const ProfileInfoCard = ({ userName, email, onEditName, onEditEmail }: ProfileInfoCardProps) => (
    <div className="bg-[#eaf0ff] border border-text-blue/20 p-6 rounded-xl shadow-sm space-y-6">
        <ProfileInfoItem
            label="Full Name"
            value={userName || "Full Name"}
            onEdit={onEditName}
            showEdit
        />
        <ProfileInfoItem
            label="Email"
            value={email || "Enter Email"}
            onEdit={onEditEmail}
            showEdit
        />
        <ProfileInfoItem
            label="Account created"
            value="May 20, 2025"
            valueColor="font-medium text-[#4c6fff]"
        />
    </div>
);

export default ProfileInfoCard; 