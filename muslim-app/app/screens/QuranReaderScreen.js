import React, { useEffect, useState, useRef } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity, TextInput } from 'react-native';
import Screen from '../components/Screen';
import { getAyahsBySurah } from '../services/QuranService';
import { colors, spacing, typography, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';

const QuranReaderScreen = ({ route, navigation }) => {
    const { surah } = route.params;
    const scrollToIndex = route.params?.scrollToIndex ?? null;
    const highlightGlobalNumber = route.params?.highlightGlobalNumber ?? null;
    const [ayahs, setAyahs] = useState([]);
    const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
    const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [gotoAyah, setGotoAyah] = useState('');

    useEffect(() => {
        navigation.setOptions({ title: surah.englishName });
        loadAyahs();
    }, [surah]);

    const loadAyahs = async () => {
        const data = await getAyahsBySurah(surah.number);
        setAyahs(data);
        const bookmarks = await StorageService.getBookmarks();
        const ids = new Set(bookmarks.filter(b => b.surahNumber === surah.number).map(b => b.number));
        setBookmarkedIds(ids);
    };

    useEffect(() => {
        if (listRef.current && ayahs.length > 0 && typeof scrollToIndex === 'number') {
            try {
                listRef.current.scrollToIndex({ index: scrollToIndex, animated: true });
            } catch (_) { }
        }
    }, [ayahs, scrollToIndex]);

    useEffect(() => {
        if (!ayahs.length) return;
        let idx = null;
        if (typeof scrollToIndex === 'number') {
            idx = scrollToIndex;
        } else if (highlightGlobalNumber) {
            idx = ayahs.findIndex(a => a.number === highlightGlobalNumber);
        }
        if (listRef.current && typeof idx === 'number' && idx >= 0) {
            const t = setTimeout(() => {
                try { listRef.current.scrollToIndex({ index: idx, animated: true }); } catch (_) { }
            }, 350);
            return () => clearTimeout(t);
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

    const listRef = useRef(null);
    const positionsRef = useRef({});

    const renderItem = ({ item }) => (
        <View style={styles.ayahContainer} onLayout={(e) => { positionsRef.current[item.number] = e.nativeEvent.layout.y; }}>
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
            <Text style={[styles.arabicText, highlightGlobalNumber === item.number && styles.arabicTextHighlight]}>{item.text}</Text>
        </View>
    );

    return (
        <Screen style={styles.container}>
            {surah.number !== 1 && surah.number !== 9 && (
                <View style={styles.header}>
                    <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</Text>
                    <TouchableOpacity onPress={() => setShowBookmarkedOnly(v => !v)} style={styles.filterButton}>
                        <Text style={styles.filterText}>{showBookmarkedOnly ? 'عرض الكل' : 'المحفوظه فقط'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => navigation.navigate('Bookmarks')} style={styles.bookmarksButton}>
                        <Text style={styles.bookmarksText}>المفضلة</Text>
                    </TouchableOpacity>
                    <View style={styles.toolsRow}>
                        <TextInput
                            style={styles.input}
                            placeholder="بحث في السورة"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="اذهب إلى آية"
                            keyboardType="numeric"
                            value={gotoAyah}
                            onChangeText={setGotoAyah}
                            onSubmitEditing={() => {
                                const idx = Math.max(0, Math.min(ayahs.length - 1, (parseInt(gotoAyah, 10) || 1) - 1));
                                try { listRef.current?.scrollToIndex({ index: idx, animated: true }); } catch (_) { }
                            }}
                        />
                    </View>
                </View>
            )}
            <FlatList
                ref={listRef}
                data={(showBookmarkedOnly ? ayahs.filter(a => bookmarkedIds.has(a.number)) : ayahs).filter(a => !searchQuery || (a.text && a.text.includes(searchQuery)))}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                initialScrollIndex={typeof scrollToIndex === 'number' ? scrollToIndex : undefined}
                onContentSizeChange={() => {
                    if (listRef.current && typeof scrollToIndex === 'number') {
                        try { listRef.current.scrollToIndex({ index: scrollToIndex, animated: true }); } catch (_) { }
                    }
                    if (listRef.current && highlightGlobalNumber && positionsRef.current[highlightGlobalNumber] != null) {
                        const y = positionsRef.current[highlightGlobalNumber];
                        try { listRef.current.scrollToOffset({ offset: Math.max(0, y - spacing.m), animated: true }); } catch (_) { }
                    }
                }}
                onScrollToIndexFailed={(info) => {
                    setTimeout(() => {
                        try { listRef.current?.scrollToIndex({ index: info.index, animated: true }); } catch (_) { }
                    }, 400);
                }}
                initialNumToRender={40}
            />
        </Screen>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.backgroundAlt,
    },
    header: {
        alignItems: 'center',
        padding: spacing.l,
        backgroundColor: colors.white,
        borderBottomWidth: 0,
        borderRadius: spacing.l,
        margin: spacing.m,
        marginBottom: spacing.s,
        ...shadows.small,
    },
    bismillah: {
        fontSize: typography.fontSize.xl,
        color: colors.primary,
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
        paddingHorizontal: spacing.s,
        paddingVertical: spacing.xs,
    },
    bookmarkIcon: {
        fontSize: typography.fontSize.l,
        color: colors.textSecondary,
    },
    bookmarkIconActive: {
        color: colors.accent,
    },
    filterButton: {
        marginTop: spacing.s,
        backgroundColor: colors.secondary,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
    },
    filterText: {
        color: colors.primary,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
    },
    bookmarksButton: {
        marginTop: spacing.xs,
        alignSelf: 'flex-start',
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
        marginTop: spacing.s,
        width: '100%',
        gap: spacing.s,
    },
    input: {
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: spacing.m,
        paddingHorizontal: spacing.m,
        paddingVertical: spacing.xs,
        fontSize: typography.fontSize.m,
        textAlign: 'right',
    },
});

export default QuranReaderScreen;
