
const determineTier = (card, program) => {
    if (!program.tiers || program.tiers.length === 0) return "Silver";

    const sortedTiers = program.tiers.sort((a, b) => a.min_points - b.min_points);

    let assignedTier = "Silver";
    for (let tier of sortedTiers) {
        if (card.points_balance >= tier.min_points || card.total_visits >= tier.min_visits) {
            assignedTier = tier.name;
        }
    }
    return assignedTier;
};
export default determineTier
