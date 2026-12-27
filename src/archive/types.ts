export type ExternalContest = {
  team_id: string;
  title: string;
  date: string;
  contest_rank: string;
  total_teams_contest: number;
  apac_rank: string;
  total_teams_apac: number | null;
};

export type InternalContest = {
  folder: string;
  title: string;
  date: string;
  setters: string[];
  testers: string[];
  info: {
    Scoreboard?: string;
    Problemset?: string;
    Upsolve?: string;
    Editorial?: string;
  };
};

export type Team = {
  team_id: string;
  team_name: string;
  participation_note?: string;
  season: string;
  team_members: string[];
  team_coaches: string[];
  icpc_contests: ExternalContest[];
};
