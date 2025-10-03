import prismaDb from "../lib/prismaDb"


export const generateVerficationToken = async (email: string) => {
    const emailToken = Math.floor(100000 + Math.random() * 900000);
    const codeToString = emailToken.toString();
    const expires = new Date(Date.now() + 1000 * 60 * 60 * 24)

    const existingToken = await prismaDb.verificationToken.findFirst({
        where: {
            email: email
        }
    })
    console.log("Existing Verification Token is: ", existingToken)
    if (existingToken) {
        await prismaDb.verificationToken.delete({
            where: {
                id: existingToken.id
            }
        })
    }

    const verificationToken = await prismaDb.verificationToken.create({
        data:{
            email: email,
            token: codeToString,
            expiresAt: expires
        }
    })
    console.log("Verfication Token: ", verificationToken)
    return verificationToken

}