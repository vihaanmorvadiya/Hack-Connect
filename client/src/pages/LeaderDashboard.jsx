import React, { useState } from 'react'
import { getTeamApplications, acceptApplication, rejectApplication } from '../services/applicationService';

const LeaderDashboard = () => {
    const [load, setLoad] = useState(false)
    const [formData, setFormData] = useState({
        'team_id': '',
        'leader_id': '',
    });

    const [teamapps, setTeamApps] = useState([]);

    const [loader, setLoader] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [processingId, setProcessingId] = useState('');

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
            setSuccess('');
            setLoader(true);
            setProcessingId(appId);

            if (action === 'accept') {
                await acceptApplication(appId, formData.leader_id);
            } else {
                await rejectApplication(appId, formData.leader_id);
            }

            const data = await getTeamApplications(formData.team_id);
            setTeamApps(data);

            setSuccess(
                action === 'accept'
                    ? 'Application accepted successfully!'
                    : 'Application rejected successfully!'
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoader(false);
            setProcessingId('');
        }
    };


    return (
        <>
            <h2>Leader Dashboard</h2>
            <form onSubmit={handleSubmit}>
                <label>Team ID:</label>
                <input type='text' name='team_id' value={formData.team_id} onChange={handleFormChange} />
                <br /><br />
                <label>Leader Id:</label>
                <input type='text' name='leader_id' value={formData.leader_id} onChange={handleFormChange} />
                <button type="submit" disabled={load}>
                    {load ? 'Loading...' : 'Submit'}
                </button>
            </form>

            {error && <p>{error}</p>}

            {!load && !error && teamapps.length === 0 && (
                <p>No applications found.</p>
            )}

            {loader && <p>Processing application...</p>}
            {success && <p>{success}</p>}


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
                                                    disabled={loader && processingId === apps.app_id}
                                                    onClick={() => handleApplicationAction(apps.app_id, 'accept')}
                                                >
                                                    {processingId === apps.app_id && loader ? 'Processing...' : 'Accept'}
                                                </button>

                                                <button
                                                    disabled={loader && processingId === apps.app_id}
                                                    onClick={() => handleApplicationAction(apps.app_id, 'reject')}
                                                >
                                                    {processingId === apps.app_id && loader ? 'Processing...' : 'Reject'}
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