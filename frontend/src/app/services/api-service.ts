import { HttpClient, HttpHeaders } from "@angular/common/http";
import { env } from "@/environments/environment";
import { inject, Inject, Injectable } from "@angular/core";
import { throws } from "assert";
import { ApiResponse } from "../models/ApiResponse";


@Injectable({
  providedIn: 'root', // <-- вот эта строка решает проблему
})
export class ApiService {
    private readonly http = inject(HttpClient);
    private apiURL = env.apiURL;

    private getApiRequestHeaders() : HttpHeaders{
        const token = localStorage.getItem('api_token');

        if(!token){
            return new HttpHeaders({
                'Accept': "application/json",
            });
        }
        return new HttpHeaders({
            'Accept': "application/json",
            'Authorization': `Bearer ${token}`
        })
    }

    public sendRequestToApi(url:string, method: "POST" | "GET" | "PUT", body?: object, parameter?:string){
        let finalUrl : string;
        if(parameter){
            finalUrl = `${this.apiURL}/${url}/${parameter}`
        }
        else{
            finalUrl =`${this.apiURL}/${url}`
        }
        if (method == "POST" && body){
            return this.http.post<ApiResponse>(finalUrl, body, {
                headers: this.getApiRequestHeaders(),
            })
        }
        else if (method == "PUT" && body){
            return this.http.put<ApiResponse>(finalUrl, body, {
                headers: this.getApiRequestHeaders()
            });
        }
        return this.http.get<ApiResponse>(finalUrl, {
            headers: this.getApiRequestHeaders()
        });
    }
}
