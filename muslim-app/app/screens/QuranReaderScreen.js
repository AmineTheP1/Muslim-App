import React, { useEffect, useState, useRef } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity, TextInput, Platform } from 'react-native';
import Screen from '../components/Screen';
import { getAyahsBySurah } from '../services/QuranService';
import { colors, spacing, typography, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import { normalizeArabic, toEnglishDigits } from '../utils/textUtils';

const QuranReaderScreen = ({ route, navigation }) => {
    const { surah } = route.params;
    const scrollToIndex = route.params?.scrollToIndex ?? null;
    const highlightGlobalNumber = route.params?.highlightGlobalNumber ?? null;
    const [ayahs, setAyahs] = useState([]);
    const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
    const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [gotoAyah, setGotoAyah] = useState('');
    const [showSearchIcon, setShowSearchIcon] = useState(false);

    const listRef = useRef(null);
    const positionsRef = useRef({});

    useEffect(() => {
        navigation.setOptions({ title: surah.name });
        loadAyahs();
    }, [surah]);

    const loadAyahs = async () => {
        const data = await getAyahsBySurah(surah.number);
        setAyahs(data);
        const bookmarks = await StorageService.getBookmarks();
        const ids = new Set(bookmarks.filter(b => b.surahNumber === surah.number).map(b => b.number));
        setBookmarkedIds(ids);
    };

    // Scroll to index or highlight on load
    useEffect(() => {
        if (!ayahs.length) return;

        let idx = -1;
        if (typeof scrollToIndex === 'number') {
            idx = scrollToIndex;
        } else if (highlightGlobalNumber) {
            idx = ayahs.findIndex(a => a.number === highlightGlobalNumber);
        }

        if (idx >= 0 && listRef.current) {
            // Small delay to ensure layout is ready
            setTimeout(() => {
                try {
                    listRef.current.scrollToIndex({ index: idx, animated: true, viewPosition: 0 });
                } catch (e) {
                    console.log('Scroll failed, retrying...', e);
                }
            }, 500);
        }
    }, [ayahs, scrollToIndex, highlightGlobalNumber]);

    const toggleBookmark = async (ayah) => {
        const isMarked = bookmarkedIds.has(ayah.number);
        if (isMarked) {
            const next = await StorageService.removeBookmark(ayah.number);
            const ids = new Set(next.filter(b => b.surahNumber === surah.number).map(b => b.number));
            setBookmarkedIds(ids);
        } else {
            const next = await StorageService.addBookmark({
                number: ayah.number,
                surahNumber: ayah.surahNumber,
                numberInSurah: ayah.numberInSurah,
                surahName: surah.name,
            });
            const ids = new Set(next.filter(b => b.surahNumber === surah.number).map(b => b.number));
            setBookmarkedIds(ids);
        }
        await StorageService.saveLastRead({ surahNumber: ayah.surahNumber, globalNumber: ayah.number, numberInSurah: ayah.numberInSurah });
    };

    const handleSearch = (text) => {
        setSearchQuery(text);
    };

    const handleGoToAyah = () => {
        if (!gotoAyah) return;

        const englishNumbers = toEnglishDigits(gotoAyah);
        const ayahNum = parseInt(englishNumbers, 10);

        if (!isNaN(ayahNum)) {
            // Use filteredAyahs to ensure index matches the rendered list
            const idx = filteredAyahs.findIndex(a => a.numberInSurah == ayahNum);

            if (idx >= 0 && listRef.current) {
                listRef.current.scrollToIndex({ index: idx, animated: true, viewPosition: 0 });
                setGotoAyah(''); // Clear input
            }
        }
    };

    const filteredAyahs = ayahs.filter(a => {
        if (showBookmarkedOnly && !bookmarkedIds.has(a.number)) return false;
        if (searchQuery) {
            const normalizedText = normalizeArabic(a.text);
            const normalizedQuery = normalizeArabic(searchQuery);
            return normalizedText.includes(normalizedQuery);
        }
        return true;
    });

    const renderHeader = () => (
        <View style={styles.header}>
            <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>

            <View style={styles.controls}>
                <TouchableOpacity onPress={() => setShowBookmarkedOnly(v => !v)} style={[styles.filterButton, showBookmarkedOnly && styles.filterButtonActive]}>
                    <Text style={[styles.filterText, showBookmarkedOnly && styles.filterTextActive]}>
                        {showBookmarkedOnly ? 'Show All' : 'Bookmarks Only'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Bookmarks')} style={styles.bookmarksButton}>
                    <Text style={styles.bookmarksText}>All Bookmarks</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.toolsRow}>
                <TextInput
                    style={styles.input}
                    placeholder="بحث في السورة"
                    value={searchQuery}
                    onChangeText={handleSearch}
                />
                <TextInput
                    style={[styles.input, styles.inputSmall]}
                    placeholder="Ayah"
                    keyboardType="numeric"
                    value={gotoAyah}
                    onChangeText={setGotoAyah}
                    onSubmitEditing={handleGoToAyah}
                />
            </View>
        </View>
    );

    const renderItem = ({ item }) => (
        <View style={styles.ayahContainer}>
            <View style={styles.ayahHeader}>
                <View style={styles.numberBadge}>
                    <Text style={styles.number}>{item.numberInSurah}</Text>
                </View>
                <TouchableOpacity onPress={() => toggleBookmark(item)} style={styles.bookmarkButton}>
                    <Text style={[styles.bookmarkIcon, bookmarkedIds.has(item.number) && styles.bookmarkIconActive]}>
                        {bookmarkedIds.has(item.number) ? '★' : '☆'}
                    </Text>
                </TouchableOpacity>
            </View>
            <Text style={[styles.arabicText, highlightGlobalNumber === item.number && styles.arabicTextHighlight]}>
                {item.text}
            </Text>
        </View>
    );

    const handleScroll = (event) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        // Show icon if scrolled down past 100px
        setShowSearchIcon(offsetY > 100);
    };

    // Scroll to top
    const scrollToTop = () => {
        if (listRef.current) {
            listRef.current.scrollToOffset({ offset: 0, animated: true });
        }
    };

    // Update header with search icon
    useEffect(() => {
        navigation.setOptions({
            headerRight: () => showSearchIcon ? (
                <TouchableOpacity onPress={scrollToTop} style={{ marginRight: spacing.m }}>
                    <Text style={{ fontSize: 24 }}>🔍</Text>
                </TouchableOpacity>
            ) : null
        });
    }, [showSearchIcon, navigation]);

    return (
        <Screen style={styles.container}>
            <FlatList
                ref={listRef}
                data={filteredAyahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                ListHeaderComponent={
                    <QuranHeader
                        showBookmarkedOnly={showBookmarkedOnly}
                        onToggleBookmarked={() => setShowBookmarkedOnly(v => !v)}
                        onPressBookmarks={() => navigation.navigate('Bookmarks')}
                        searchQuery={searchQuery}
                        onSearch={handleSearch}
                        gotoAyah={gotoAyah}
                        onGotoAyah={setGotoAyah}
                        onSubmitGoto={handleGoToAyah}
                    />
                }
                contentContainerStyle={styles.list}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                onScrollToIndexFailed={(info) => {
                    const wait = new Promise(resolve => setTimeout(resolve, 500));
                    wait.then(() => {
                        listRef.current?.scrollToIndex({ index: info.index, animated: true, viewPosition: 0 });
                    });
                }}
                initialNumToRender={20}
                maxToRenderPerBatch={20}
                windowSize={10}
                keyboardShouldPersistTaps="handled"
            />
        </Screen>
    );
};

const QuranHeader = React.memo(({
    showBookmarkedOnly,
    onToggleBookmarked,
    onPressBookmarks,
    searchQuery,
    onSearch,
    gotoAyah,
    onGotoAyah,
    onSubmitGoto
}) => (
    <View style={styles.header}>
        <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>

        <View style={styles.controls}>
            <TouchableOpacity onPress={onToggleBookmarked} style={[styles.filterButton, showBookmarkedOnly && styles.filterButtonActive]}>
                <Text style={[styles.filterText, showBookmarkedOnly && styles.filterTextActive]}>
                    {showBookmarkedOnly ? 'Show All' : 'Bookmarks Only'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onPressBookmarks} style={styles.bookmarksButton}>
                <Text style={styles.bookmarksText}>All Bookmarks</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.toolsRow}>
            <TextInput
                style={styles.input}
                placeholder="بحث في السورة (Search)"
                value={searchQuery}
                onChangeText={onSearch}
            />
            <TextInput
                style={[styles.input, styles.inputSmall]}
                placeholder="Ayah #"
                keyboardType="numeric"
                value={gotoAyah}
                onChangeText={onGotoAyah}
                onSubmitEditing={onSubmitGoto}
            />
        </View>
    </View>
));

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.backgroundAlt,
        flex: 1,
    },
    header: {
        alignItems: 'center',
        padding: spacing.m,
        backgroundColor: colors.white,
        borderRadius: spacing.l,
        marginBottom: spacing.m,
        ...shadows.small,
    },
    bismillah: {
        fontSize: typography.fontSize.xl,
        color: colors.primary,
        marginBottom: spacing.m,
    },
    controls: {
        flexDirection: 'row',
        gap: spacing.m,
        marginBottom: spacing.m,
    },
    list: {
        padding: spacing.m,
    },
    ayahContainer: {
        backgroundColor: colors.white,
        padding: spacing.m,
        marginBottom: spacing.m,
        borderRadius: spacing.l,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.small,
    },
    ayahHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.s,
    },
    numberBadge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.accent,
    },
    number: {
        fontSize: typography.fontSize.xs,
        color: colors.primary,
        fontWeight: 'bold',
    },
    arabicText: {
        fontSize: typography.fontSize.xxl,
        color: colors.text,
        textAlign: 'right',
        lineHeight: 48,
    },
    arabicTextHighlight: {
        color: colors.primaryDark,
        backgroundColor: '#F9FFF4',
    },
    bookmarkButton: {
        padding: spacing.xs,
    },
    bookmarkIcon: {
        fontSize: typography.fontSize.l,
        color: colors.textSecondary,
    },
    bookmarkIconActive: {
        color: colors.accent,
    },
    filterButton: {
        backgroundColor: colors.secondary,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
    },
    filterButtonActive: {
        backgroundColor: colors.primary,
    },
    filterText: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
    },
    filterTextActive: {
        color: colors.white,
    },
    bookmarksButton: {
        backgroundColor: colors.secondary,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
    },
    bookmarksText: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
    },
    toolsRow: {
        flexDirection: 'row',
        width: '100%',
        gap: spacing.s,
    },
    input: {
        flex: 1,
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: spacing.m,
        paddingHorizontal: spacing.m,
        paddingVertical: spacing.s,
        fontSize: typography.fontSize.m,
        textAlign: 'right',
    },
    inputSmall: {
        flex: 0.3,
        textAlign: 'center',
    },
});

export default QuranReaderScreen;
