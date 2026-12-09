const OPTIONS = [
    { value: 'attendee', title: 'Attendee', text: 'I want to find events and join them.'},
    { value: 'organizer', title: 'Organizer', text: 'I want to publish and manage events.'},
];

export default function RoleSelector({ value, onChange }) {
    return (
        <div className="role-options">
            {OPTIONS.map((option) => (
                <label
                    key={option.value}
                    className={`role-option ${value === option.value ? 'selected' : ''}`}
                >
                    <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={value === option.value}
                        onChange={() => onChange(option.value)}
                    />
                    <span>
                        <strong>{option.title}</strong>
                        <br />
                        <small>{option.text}</small>
                    </span>
                </label>
            ))}
        </div>
    );
}