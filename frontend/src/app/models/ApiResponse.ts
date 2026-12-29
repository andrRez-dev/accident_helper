import { HelpRequest } from "./HelpRequest"

export interface ApiResponse<T = any>{
    message:string,
    data?: T,
}