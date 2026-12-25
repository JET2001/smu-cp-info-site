export type ExternalContest = {
  team_id: string;
  title: string;
  date: string;
  contest_rank: string;
  apac_rank: string;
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
  season: string;
  team_members: string[];
  team_coaches: string[];
  icpc_contests: ExternalContest[];
};
