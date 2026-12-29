export interface HelpRequest {
  id: number;
  user_id: number;
  user_name: string;
  inc_id:number,
  created_at:string,
  status: 'pending' | 'accepted' | 'rejected' | 'completed';
}
