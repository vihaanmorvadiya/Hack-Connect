import pool from "../db.js"

export async function getAllTeams(req, res) {
    const{hack_id}= req.query;

    let sqlQuery;
    let VALUES;

    if(!hack_id){
        sqlQuery = "SELECT * FROM teams";
        VALUES = [];
    }
    else{
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

        if (!uuidRegex.test(hack_id)) {
        return res.status(400).json({ error: "Invalid hackathon UUID" });
        }
        sqlQuery = "SELECT * FROM teams WHERE hack_id=$1";
        VALUES = [hack_id]
    }
    try {
        const result = await pool.query(sqlQuery,VALUES);
        res.status(200).json(result.rows);
    }
    catch (err) {
        console.error("Database query error", err.stack)
        res.status(500).json({ error: "Internal server error" })
    }
};

export async function createTeam(req, res) {
    const { team_name, description, hack_id, leader_id } = req.body;
    const max_members = Number(req.body.max_members);

    if (!team_name || !req.body.max_members || !hack_id || !leader_id) {
        return res.status(400).json({
            error: 'Team name, team size, Hack_id and Leader_id are required'
        });
    }

    if (!Number.isInteger(max_members) || max_members <= 0) {
        return res.status(400).json({
            error: 'Max members should be a positive integer'
        });
    }

    const hackQuery =
        'SELECT min_team_size,max_team_size FROM hackathons WHERE hack_id = $1';

    const userQuery =
        'SELECT EXISTS(SELECT 1 FROM users WHERE user_id = $1)';

    const membershipQuery =
        'SELECT EXISTS(SELECT 1 FROM team_members WHERE user_id = $1 AND hack_id = $2)';

    const sqlQuery =
        'INSERT INTO teams(team_name,description,max_members,hack_id,leader_id) VALUES($1,$2,$3,$4,$5) RETURNING *';

    const VALUES = [team_name, description, max_members, hack_id, leader_id];

    let client;
    let transactionStarted = false;

    try {
        // 1. Validate hackathon
        const hackResult = await pool.query(hackQuery, [hack_id]);

        if (hackResult.rows.length === 0) {
            return res.status(404).json({ error: 'Hackathon not found' });
        }

        const minSize = hackResult.rows[0].min_team_size;
        const maxSize = hackResult.rows[0].max_team_size;

        if (
            (minSize !== null && max_members < minSize) ||
            (maxSize !== null && max_members > maxSize)
        ) {
            return res.status(400).json({
                error: `Team size can be ${minSize}-${maxSize} only`
            });
        }

        // 2. Validate leader
        const userResult = await pool.query(userQuery, [leader_id]);

        if (!userResult.rows[0].exists) {
            return res.status(404).json({ error: 'Leader not found' });
        }

        // 3. Check existing membership
        const membershipResult = await pool.query(
            membershipQuery,
            [leader_id, hack_id]
        );

        if (membershipResult.rows[0].exists) {
            return res.status(400).json({
                error: 'You are already part of a team for this hackathon'
            });
        }

        // 4. Start transaction
        client = await pool.connect();

        await client.query('BEGIN');
        transactionStarted = true;

        const result = await client.query(sqlQuery, VALUES);

        const teamID = result.rows[0].team_id;

        const leaderQuery =
            'INSERT INTO team_members(team_id,user_id,hack_id) VALUES($1,$2,$3)';

        await client.query(leaderQuery, [teamID, leader_id, hack_id]);

        await client.query('COMMIT');
        transactionStarted = false;

        return res.status(201).json({
            message: 'Team created successfully and leader added as member',
            data: result.rows[0]
        });

    } catch (error) {
        if (client && transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error('Team creation error:', error);

        if (error.code === '22P02') {
            return res.status(400).json({ error: 'Invalid ID format' });
        }

        return res.status(500).json({
            error: 'Team creation unsuccessful'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
}

export const seeApplications = async (req, res) => {
    const { id } = req.params;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
        return res.status(400).json({ error: "Invalid team UUID" });
    }

    const applicationsQuery = `
                                SELECT 
                                    users.name AS applicant_name,
                                    applications.app_id,
                                    applications.message,
                                    applications.status,
                                    applications.created_at AS applied_at,
                                    users.college,
                                    users.about
                                FROM applications 
                                INNER JOIN users 
                                ON applications.user_id = users.user_id
                                WHERE applications.team_id=$1
                                ORDER BY applications.created_at DESC
                                `;
    try {
        const applicationResult = await pool.query(applicationsQuery, [id])
        return res.status(200).json(applicationResult.rows)
    }
    catch(error){
        console.error("Database query error", error.stack)
        res.status(500).json({ error: "Internal server error" })
    }
}

export const getTeamById = async (req, res) => {
    const { id } = req.params;

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidRegex.test(id)) {
        return res.status(400).json({ error: "Invalid UUID" });
    }

    const sqlQuery = `SELECT * FROM teams WHERE team_id=$1`;
    try {
        const result = await pool.query(sqlQuery, [id]);
        if (result.rows.length == 0) {
            return res.status(404).json({ error: "No team found" });
        }
        res.status(200).json(result.rows[0]);
    }
    catch (error) {
        console.error("Database query error", error.stack);
        res.status(500).json({ error: 'Internal server error' });
    }
};