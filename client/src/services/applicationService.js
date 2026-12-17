export async function createApplication(appData) {
    const response = await fetch("http://localhost:3000/api/applications", {
        method: 'POST',
        body: JSON.stringify(appData),
        headers: {
            "Content-Type": "application/json"
        },
    })

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create application");
    }

    return response.json();
}

export async function getMyApplications(userId) {
    const response = await fetch(`http://localhost:3000/api/applications/user/${userId}`)

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch applications")
    }

    return response.json();
}

export async function getTeamApplications(teamId) {
    const response = await fetch(`http://localhost:3000/api/applications/team/${teamId}`)

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch applications for this team")
    }

    return response.json();
}

export async function acceptApplication(id,leaderId) {
    const response = await fetch(`http://localhost:3000/api/applications/${id}/accept`,
        {
            method: 'PATCH',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({leader_id : leaderId})
        }
    );

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to accept application");
    }

    return response.json();
}

export async function rejectApplication(id,leaderId) {
    const response = await fetch(`http://localhost:3000/api/applications/${id}/reject`,
        {
            method: 'PATCH',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({leader_id : leaderId})
        }
    );

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to reject application");
    }

    return response.json();
}