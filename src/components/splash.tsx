import { Image } from 'expo-image';
import { View } from "react-native";
const splashImage = require('../assets/images/loading.gif');

export default function Splash() {
    return (
        <View className="z-50 absolute top-0 left-0 bottom-0 right-0 flex-1 w-full h-full flex justify-center items-center bg-black/50">
            <Image
                source={splashImage}
                style={{ width: 160, height: 160 }}
                contentFit="contain"
                transition={100}
                autoplay={true}
            />
        </View>
    );
}