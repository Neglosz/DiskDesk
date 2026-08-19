import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const StarRating = ({ rating, onRatingChange, size = 30, editable = true, color = '#FFD700' }) => {
    const stars = [1, 2, 3, 4, 5];

    return (
        <View style={{ flexDirection: 'row', gap: 5 }}>
            {stars.map((star) => (
                <TouchableOpacity
                    key={star}
                    onPress={() => editable && onRatingChange && onRatingChange(star)}
                    disabled={!editable}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={size}
                        color={star <= rating ? color : '#D3D3D3'}
                    />
                </TouchableOpacity>
            ))}
        </View>
    );
};

export default StarRating;
