import Twit from "twit";
import UserModel from "../models/User";
import { Airdrop } from "../blockchain/airdrop";
import TwitterFollowedUser from "../models/TwitterFoolowedUser";

const T = new Twit({
    consumer_key: `${process.env.TWITTER_CONSUMER_KEY}`,
    consumer_secret: `${process.env.TWITTER_CONSUMER_SECRET}`,
    access_token: process.env.TWITTER_ACCESS_TOKEN,
    access_token_secret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    timeout_ms: 60 * 1000,
    strictSSL: true,
});

const stream = T.stream('user');

stream.on('follow', followed);

async function followed(event: any) {
    const name = event.source.name;
    const screenName = event.source.screen_name;

    const user = await UserModel.findOne({ twitter: name });

    if (user) {
        const tx = await Airdrop(user.wallet_address, 1000000);

        try {
            await TwitterFollowedUser.updateOne({ username: name }, { followed: true });
            return { status: true, message: 'Airfropped Successfully. \n TX:', tx };
        } catch (error) {

        }
    } else {
        return { status: false, message: 'User Not Found.' };
    }

    tweetNow(`@${screenName} Thank you for following!`);
}

function tweetNow(tweetTxt: string) {
    const tweet = { status: tweetTxt };

    T.post('statuses/update', tweet, (err, data, response) => {
        if (err) {
            console.log("Error in replying:", err);
        } else {
            console.log("Gratitude shown successfully");
        }
    });
}