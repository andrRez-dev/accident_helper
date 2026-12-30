import { HelpRequest } from "./HelpRequest";

export interface Incident {
  id: number;
  type_id: number;
  type: string;
  long: number;
  lat: number;
  description: string;
  created_at: string;
  author: {
    id:string,
    name: string,
    email: string,
    phone: string
  }
  is_active: boolean;
  photo: string;
  help_requests : HelpRequest[]
}