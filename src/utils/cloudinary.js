import {v2 as cloudinary} from 'cloudinary';
import fs from "fs";
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});
const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return console.log("File Path not found!");
        // uploading files on cloudinary
        const response = await cloudinary.uploader.upload(localFilePath,{
            resource_type: "auto"
        })
        // file Upload successfull now unlinking this from local storage
        fs.unlinkSync(localFilePath)
        return response   
    } catch (error) {
         // removing the locally saved temporary file as the upload operation got failed 
        try {
            fs.unlinkSync(localFilePath);
        } catch (unlinkErr) {
            console.log("Failed to remove temp file:", unlinkErr);
        }
        return null;
    }
}
export {uploadOnCloudinary}