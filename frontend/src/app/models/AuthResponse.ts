export interface AuthResponse{
    status:boolean,
    token:string,
    user_info: {
        id: number,
        name: string,
        email: string,
        email_verified_at: string,
        car_photo: string,
        phone: string,
        created_at: string,
        updated_at : string
    }
}