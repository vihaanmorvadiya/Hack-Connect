
import { useState } from 'react';
import { getMyApplications } from '../services/applicationService';

const MyApplicationsPage = () => {
    const [load, setLoad] = useState(false);
    const [myApps, setMyApps] = useState([]);
    const [userData, setUserData] = useState({
        user_id: ''
    });
    const [error, setError] = useState('');

    const handleFormChange = (e) => {
        setUserData({
            ...userData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoad(true);
        setError('');
        setMyApps([]);

        try {
            const data = await getMyApplications(userData.user_id);
            setMyApps(data);
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoad(false);
        }
    };

    return (
        <>
            <h2>My Applications</h2>

            <form onSubmit={handleSubmit}>
                <label>User ID:</label>

                <input
                    type="text"
                    name="user_id"
                    value={userData.user_id}
                    onChange={handleFormChange}
                    required
                />

                <button type="submit" disabled={load}>
                    {load ? 'Loading...' : 'Submit'}
                </button>
            </form>

            {error && <p>{error}</p>}

            {!load && !error && myApps.length === 0 && (
                <p>No applications found.</p>
            )}

            {myApps.map((apps) => (
                <div key={apps.app_id} className='display'>
                    <div>Team Name: {apps.team_name}</div>
                    <div>Hackathon: {apps.hackathon_name}</div>
                    <div>Status: {apps.status}</div>
                    <div>Message: {apps.message}</div>
                    <div>Created At: {apps.created_at}</div>
                </div>
            ))}
        </>
    );
};

export default MyApplicationsPage;
