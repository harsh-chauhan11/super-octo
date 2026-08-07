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
const deleteFromCloudinary = async (fileUrl, resourceType = "image") => {
    try {
        if (!fileUrl) return null
        const urlParts = fileUrl.split("/upload/")
        if (urlParts.length < 2) return null
        let pathAfterUpload = urlParts[1]
        const segments = pathAfterUpload.split("/")
        if (/^v\d+$/.test(segments[0])) {
            segments.shift()
        }
        const fileNameWithExtension = segments.pop()
        const fileName = fileNameWithExtension.split(".")[0]
        const publicId = segments.length ? `${segments.join("/")}/${fileName}` : fileName
        const response = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        })
        return response
    } catch (error) {
        console.error("Error deleting file from cloudinary:", error)
        return null
    }
}
export {uploadOnCloudinary, deleteFromCloudinary}