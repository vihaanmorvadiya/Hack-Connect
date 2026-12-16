import React, { useState } from 'react'
import { getTeamApplications,acceptApplication,rejectApplication } from '../services/applicationService';

const LeaderDashboard = () => {
    const [load, setLoad] = useState(false)
    const [formData, setFormData] = useState({
        'team_id': ''
    });
    const [error, setError] = useState("");
    const [teamapps, setTeamApps] = useState([]);

    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoad(true);
        setError('');
        setTeamApps([])

        try {
            const data = await getTeamApplications(formData.team_id);
            setTeamApps(data)
        }
        catch (error) {
            setError(error.message);
        }
        finally {
            setLoad(false);
        }
    }

    const handleApplicationAction = async (appId, action) => {
        try {
            setError('');

            if (action === 'accept') {
                await acceptApplication(appId);
            } else {
                await rejectApplication(appId);
            }

            // Refresh applications after the action
            const data = await getTeamApplications(formData.team_id);
            setTeamApps(data);

        } catch (error) {
            setError(error.message);
        }
    };


    return (
        <>
            <h2>Leader Dashboard</h2>
            <form onSubmit={handleSubmit}>
                <label>Team ID:</label>
                <input type='text' name='team_id' value={formData.team_id} onChange={handleFormChange} />
                <button type="submit" disabled={load}>
                    {load ? 'Loading...' : 'Submit'}
                </button>
            </form>

            {error && <p>{error}</p>}

            {!load && !error && teamapps.length === 0 && (
                <p>No applications found.</p>
            )}


            {teamapps.length > 0 && (
                <div className="table-container">
                    <table className="applicant-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>College</th>
                                <th>About</th>
                                <th>Application Message</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {teamapps.map((apps) => (
                                <tr key={apps.app_id}>
                                    <td>{apps.name}</td>
                                    <td>{apps.college}</td>
                                    <td>{apps.about}</td>
                                    <td>{apps.message}</td>
                                    <td>{apps.status}</td>
                                    <td>
                                        {apps.status === 'pending' ? (
                                            <>
                                                <button
                                                    onClick={() => handleApplicationAction(apps.app_id, 'accept')}
                                                >
                                                    Accept
                                                </button>

                                                <button
                                                    onClick={() => handleApplicationAction(apps.app_id, 'reject')}
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </>

    )
}

export default LeaderDashboard