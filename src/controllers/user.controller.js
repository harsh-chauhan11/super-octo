import {asyncHandler} from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import {User} from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
const registerUser = asyncHandler(async (req,res) => {
    // get user details from frontend
    const {fullName,email,username,password} =req.body
    // validation - not empty
    if ([fullName,email,username,password].some((field)=> field?.trim() === "")) {
        throw new ApiError(400,"All fields are required")
    }
    // check if user already exixts or not! checked by unique fields
    const existedUser = await User.findOne({
        $or: [{username},{email}]
    })
    if (existedUser) {
        throw new ApiError(409,"User with given username or email alreday exists")
    }
    // check for images and avatar
    const avatarLocalPath = req.files?.avatar[0]?.path
    if (!avatarLocalPath) {
        throw new ApiError(400,"Avatar is required")
    }
    // upload them on cloudinary and check avatar as it is required
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    let coverImageLocalPath;
    let coverImage;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0){
        coverImageLocalPath = req.files.coverImage[0].path
    }
    if (coverImageLocalPath) {
        coverImage = await uploadOnCloudinary(coverImageLocalPath)
    }
    if (!avatar) {
        throw new ApiError(400,"Avatar is required")
    }
    //create user object - create entry in Database
    const user = await User.create({
        fullName,
        email,
        password,
        username: username.toLowerCase(),
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
    })
    // remove password and refreshtoken field from response
    const createdUser =  await User.findById(user._id).select("-password -refreshToken")
    // check for user creation 
    if (!createdUser){
        throw new ApiError(500,"Something went wrong while registering the user")
    }
    // return response
    return res.status(201).json(
        new ApiResponse(200,createdUser,"Registered successfully")
    )
})
export {registerUser}