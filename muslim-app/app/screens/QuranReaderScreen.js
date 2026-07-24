import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Screen from '../components/Screen';
import { getAyahsBySurah } from '../services/QuranService';
import { colors, spacing, typography, shadows } from '../styles/theme';
import StorageService from '../services/StorageService';
import {
    matchesArabicText,
    shouldShowBismillah,
    toEnglishDigits,
} from '../utils/textUtils';

const BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

export { shouldShowBismillah };

const QuranReaderScreen = ({ route, navigation }) => {
    const { surah } = route.params;
    const requestedScrollIndex = route.params?.scrollToIndex ?? null;
    const requestedGlobalNumber = route.params?.highlightGlobalNumber ?? null;

    const [ayahs, setAyahs] = useState([]);
    const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
    const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [gotoAyah, setGotoAyah] = useState('');
    const [gotoMessage, setGotoMessage] = useState('');
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [highlightedNumber, setHighlightedNumber] = useState(requestedGlobalNumber);
    const [scrollRequest, setScrollRequest] = useState(null);

    const listRef = useRef(null);
    const scrollRetryTimeoutRef = useRef(null);
    const scrollRetryCountRef = useRef(0);
    const lastReadTimeoutRef = useRef(null);
    const lastSavedNumberRef = useRef(null);
    const lastReadErrorShownRef = useRef(false);

    const loadAyahs = useCallback(async () => {
        setLoading(true);
        setError(false);

        try {
            const data = await getAyahsBySurah(surah.number);
            setAyahs(data);
        } catch (loadError) {
            console.error(`Error loading surah ${surah.number}:`, loadError);
            setError(true);
        } finally {
            setLoading(false);
        }
    }, [surah.number]);

    const loadBookmarks = useCallback(async () => {
        try {
            const bookmarks = await StorageService.getBookmarks();
            setBookmarkedIds(new Set(
                bookmarks
                    .filter((bookmark) => bookmark.surahNumber === surah.number)
                    .map((bookmark) => bookmark.number)
            ));
        } catch (bookmarkError) {
            console.error('Error loading Quran bookmarks:', bookmarkError);
            Alert.alert('تعذر تحميل العلامات', 'يمكنك متابعة القراءة والمحاولة مرة أخرى لاحقاً.');
        }
    }, [surah.number]);

    useEffect(() => {
        navigation.setOptions({ title: surah.name });
        setAyahs([]);
        setSearchQuery('');
        setShowBookmarkedOnly(false);
        setGotoAyah('');
        setGotoMessage('');
        setHighlightedNumber(requestedGlobalNumber);
        loadAyahs();
    }, [loadAyahs, navigation, requestedGlobalNumber, surah.name]);

    useFocusEffect(
        useCallback(() => {
            loadBookmarks();
        }, [loadBookmarks])
    );

    const filteredAyahs = useMemo(() => ayahs.filter((ayah) => {
        if (showBookmarkedOnly && !bookmarkedIds.has(ayah.number)) {
            return false;
        }

        if (searchQuery.trim()) {
            return matchesArabicText(ayah.text, searchQuery);
        }

        return true;
    }), [ayahs, bookmarkedIds, searchQuery, showBookmarkedOnly]);

    useEffect(() => {
        if (ayahs.length === 0) return;

        let target = null;
        if (Number.isInteger(requestedGlobalNumber)) {
            target = ayahs.find((ayah) => ayah.number === requestedGlobalNumber);
        } else if (
            Number.isInteger(requestedScrollIndex)
            && requestedScrollIndex >= 0
            && requestedScrollIndex < ayahs.length
        ) {
            target = ayahs[requestedScrollIndex];
        }

        if (target) {
            setSearchQuery('');
            setShowBookmarkedOnly(false);
            setHighlightedNumber(target.number);
            setScrollRequest({ globalNumber: target.number, token: Date.now() });
        }
    }, [ayahs, requestedGlobalNumber, requestedScrollIndex]);

    useEffect(() => {
        if (!scrollRequest || filteredAyahs.length === 0) return undefined;

        const index = filteredAyahs.findIndex(
            (ayah) => ayah.number === scrollRequest.globalNumber
        );
        if (index < 0) return undefined;

        scrollRetryCountRef.current = 0;
        const timeout = setTimeout(() => {
            listRef.current?.scrollToIndex({
                index,
                animated: true,
                viewPosition: 0,
            });
            setScrollRequest(null);
        }, 250);

        return () => clearTimeout(timeout);
    }, [filteredAyahs, scrollRequest]);

    useEffect(() => () => {
        if (scrollRetryTimeoutRef.current) {
            clearTimeout(scrollRetryTimeoutRef.current);
        }
        if (lastReadTimeoutRef.current) {
            clearTimeout(lastReadTimeoutRef.current);
        }
    }, []);

    const toggleBookmark = async (ayah) => {
        try {
            const next = bookmarkedIds.has(ayah.number)
                ? await StorageService.removeBookmark(ayah.number)
                : await StorageService.addBookmark({
                    number: ayah.number,
                    surahNumber: ayah.surahNumber,
                    numberInSurah: ayah.numberInSurah,
                    surahName: surah.name,
                });

            setBookmarkedIds(new Set(
                next
                    .filter((bookmark) => bookmark.surahNumber === surah.number)
                    .map((bookmark) => bookmark.number)
            ));
        } catch (bookmarkError) {
            console.error('Error updating Quran bookmark:', bookmarkError);
            Alert.alert('تعذر حفظ العلامة', 'لم يتم تغيير العلامة. حاول مرة أخرى.');
        }
    };

    const handleGoToAyah = () => {
        const ayahNumber = Number.parseInt(toEnglishDigits(gotoAyah), 10);
        const target = ayahs.find((ayah) => ayah.numberInSurah === ayahNumber);

        if (!target) {
            setGotoMessage(`أدخل رقماً بين 1 و ${surah.numberOfAyahs}`);
            return;
        }

        setGotoAyah('');
        setGotoMessage('');
        setSearchQuery('');
        setShowBookmarkedOnly(false);
        setHighlightedNumber(target.number);
        setScrollRequest({ globalNumber: target.number, token: Date.now() });
    };

    const handleScroll = (event) => {
        const shouldShow = event.nativeEvent.contentOffset.y > 180;
        setShowScrollTop((current) => (
            current === shouldShow ? current : shouldShow
        ));
    };

    const scrollToTop = () => {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
    };

    const handleScrollToIndexFailed = useCallback((info) => {
        const estimatedOffset = Math.max(
            0,
            info.averageItemLength * Math.max(info.index - 1, 0)
        );
        listRef.current?.scrollToOffset({
            offset: estimatedOffset,
            animated: false,
        });

        if (scrollRetryCountRef.current >= 3) {
            return;
        }

        scrollRetryCountRef.current += 1;
        if (scrollRetryTimeoutRef.current) {
            clearTimeout(scrollRetryTimeoutRef.current);
        }
        scrollRetryTimeoutRef.current = setTimeout(() => {
            listRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
                viewPosition: 0,
            });
        }, 200);
    }, []);

    const onViewableItemsChanged = useRef(({ viewableItems }) => {
        const visibleAyah = viewableItems.find(
            ({ isViewable, item }) => isViewable && item?.number
        )?.item;

        if (!visibleAyah || visibleAyah.number === lastSavedNumberRef.current) {
            return;
        }

        if (lastReadTimeoutRef.current) {
            clearTimeout(lastReadTimeoutRef.current);
        }

        lastReadTimeoutRef.current = setTimeout(async () => {
            try {
                await StorageService.saveLastRead({
                    surahNumber: visibleAyah.surahNumber,
                    globalNumber: visibleAyah.number,
                    numberInSurah: visibleAyah.numberInSurah,
                });
                lastSavedNumberRef.current = visibleAyah.number;
                lastReadErrorShownRef.current = false;
            } catch (saveError) {
                console.error('Error saving Quran reading position:', saveError);
                if (!lastReadErrorShownRef.current) {
                    lastReadErrorShownRef.current = true;
                    Alert.alert(
                        'تعذر حفظ موضع القراءة',
                        'يمكنك متابعة القراءة، لكن موضعك الحالي لم يُحفظ.'
                    );
                }
            }
        }, 600);
    }).current;

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 55,
        minimumViewTime: 400,
    }).current;

    useEffect(() => {
        navigation.setOptions({
            headerRight: () => showScrollTop ? (
                <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel="Scroll to the top of the surah"
                    onPress={scrollToTop}
                    style={styles.headerButton}
                >
                    <Text style={styles.headerButtonText}>↑</Text>
                </TouchableOpacity>
            ) : null,
        });
    }, [navigation, showScrollTop]);

    const renderItem = ({ item }) => {
        const isBookmarked = bookmarkedIds.has(item.number);

        return (
            <View style={styles.ayahContainer}>
                <View style={styles.ayahHeader}>
                    <View style={styles.numberBadge}>
                        <Text style={styles.number}>{item.numberInSurah}</Text>
                    </View>
                    <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={
                            isBookmarked
                                ? `Remove bookmark from ayah ${item.numberInSurah}`
                                : `Bookmark ayah ${item.numberInSurah}`
                        }
                        accessibilityState={{ selected: isBookmarked }}
                        onPress={() => toggleBookmark(item)}
                        style={styles.bookmarkButton}
                    >
                        <Text style={[
                            styles.bookmarkIcon,
                            isBookmarked && styles.bookmarkIconActive,
                        ]}>
                            {isBookmarked ? '★' : '☆'}
                        </Text>
                    </TouchableOpacity>
                </View>
                <Text style={[
                    styles.arabicText,
                    highlightedNumber === item.number && styles.arabicTextHighlight,
                ]}>
                    {item.text}
                </Text>
            </View>
        );
    };

    if (loading) {
        return (
            <Screen style={styles.container}>
                <View style={styles.stateContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={styles.stateSubtitle}>جاري تحميل السورة من جهازك</Text>
                </View>
            </Screen>
        );
    }

    if (error) {
        return (
            <Screen style={styles.container}>
                <View style={styles.stateContainer}>
                    <Text style={styles.stateTitle}>تعذر فتح السورة</Text>
                    <Text style={styles.stateSubtitle}>
                        لم يتم العثور على البيانات المحلية الآن. حاول مرة أخرى.
                    </Text>
                    <TouchableOpacity
                        accessibilityRole="button"
                        style={styles.retryButton}
                        onPress={loadAyahs}
                    >
                        <Text style={styles.retryText}>إعادة المحاولة</Text>
                    </TouchableOpacity>
                </View>
            </Screen>
        );
    }

    return (
        <Screen style={styles.container}>
            <FlatList
                ref={listRef}
                data={filteredAyahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                ListHeaderComponent={(
                    <QuranHeader
                        showBismillah={shouldShowBismillah(surah.number)}
                        showBookmarkedOnly={showBookmarkedOnly}
                        onToggleBookmarked={() => setShowBookmarkedOnly((value) => !value)}
                        onPressBookmarks={() => navigation.navigate('Bookmarks')}
                        searchQuery={searchQuery}
                        onSearch={(value) => {
                            setSearchQuery(value);
                            setGotoMessage('');
                        }}
                        gotoAyah={gotoAyah}
                        gotoMessage={gotoMessage}
                        onGotoAyah={(value) => {
                            setGotoAyah(value);
                            setGotoMessage('');
                        }}
                        onSubmitGoto={handleGoToAyah}
                    />
                )}
                ListEmptyComponent={(
                    <View style={styles.emptyResults}>
                        <Text style={styles.stateTitle}>لا توجد آيات مطابقة</Text>
                        <Text style={styles.stateSubtitle}>
                            غيّر البحث أو اعرض جميع الآيات.
                        </Text>
                    </View>
                )}
                contentContainerStyle={styles.list}
                onScroll={handleScroll}
                scrollEventThrottle={32}
                onScrollToIndexFailed={handleScrollToIndexFailed}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                initialNumToRender={16}
                maxToRenderPerBatch={16}
                windowSize={9}
                keyboardShouldPersistTaps="handled"
            />
        </Screen>
    );
};

const QuranHeader = React.memo(({
    showBismillah,
    showBookmarkedOnly,
    onToggleBookmarked,
    onPressBookmarks,
    searchQuery,
    onSearch,
    gotoAyah,
    gotoMessage,
    onGotoAyah,
    onSubmitGoto,
}) => (
    <View style={styles.header}>
        {showBismillah && (
            <Text style={styles.bismillah}>{BISMILLAH}</Text>
        )}

        <View style={styles.controls}>
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityState={{ selected: showBookmarkedOnly }}
                onPress={onToggleBookmarked}
                style={[
                    styles.filterButton,
                    showBookmarkedOnly && styles.filterButtonActive,
                ]}
            >
                <Text style={[
                    styles.filterText,
                    showBookmarkedOnly && styles.filterTextActive,
                ]}>
                    {showBookmarkedOnly ? 'Show All' : 'Bookmarks Only'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                accessibilityRole="button"
                onPress={onPressBookmarks}
                style={styles.bookmarksButton}
            >
                <Text style={styles.bookmarksText}>All Bookmarks</Text>
            </TouchableOpacity>
        </View>

        <View style={styles.toolsRow}>
            <TextInput
                accessibilityLabel="Search within this surah"
                style={styles.input}
                placeholder="بحث في السورة (Search)"
                value={searchQuery}
                onChangeText={onSearch}
            />
            <TextInput
                accessibilityLabel="Go to ayah number"
                style={[styles.input, styles.inputSmall]}
                placeholder="رقم الآية"
                keyboardType="number-pad"
                returnKeyType="go"
                value={gotoAyah}
                onChangeText={onGotoAyah}
                onSubmitEditing={onSubmitGoto}
            />
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="الذهاب إلى رقم الآية"
                style={styles.gotoButton}
                onPress={onSubmitGoto}
            >
                <Text style={styles.gotoButtonText}>اذهب</Text>
            </TouchableOpacity>
        </View>
        {!!gotoMessage && (
            <Text accessibilityLiveRegion="polite" style={styles.inputError}>
                {gotoMessage}
            </Text>
        )}
    </View>
));

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.backgroundAlt,
        flex: 1,
    },
    stateContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    stateTitle: {
        color: colors.primaryDark,
        fontSize: typography.fontSize.l,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    stateSubtitle: {
        color: colors.textSecondary,
        fontSize: typography.fontSize.s,
        lineHeight: 22,
        marginTop: spacing.s,
        textAlign: 'center',
    },
    retryButton: {
        backgroundColor: colors.primary,
        borderRadius: spacing.m,
        marginTop: spacing.l,
        paddingHorizontal: spacing.l,
        paddingVertical: spacing.s,
    },
    retryText: {
        color: colors.white,
        fontSize: typography.fontSize.m,
        fontWeight: 'bold',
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
        textAlign: 'center',
        lineHeight: 40,
    },
    controls: {
        flexDirection: 'row',
        gap: spacing.m,
        marginBottom: spacing.m,
    },
    list: {
        flexGrow: 1,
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
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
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
        paddingVertical: spacing.s,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
        justifyContent: 'center',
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
        paddingVertical: spacing.s,
        paddingHorizontal: spacing.m,
        borderRadius: spacing.m,
        justifyContent: 'center',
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
        flex: 0.35,
        textAlign: 'center',
    },
    gotoButton: {
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primary,
        borderRadius: spacing.m,
        paddingHorizontal: spacing.m,
    },
    gotoButtonText: {
        color: colors.white,
        fontSize: typography.fontSize.s,
        fontWeight: 'bold',
    },
    inputError: {
        alignSelf: 'stretch',
        color: colors.error,
        fontSize: typography.fontSize.xs,
        marginTop: spacing.s,
        textAlign: 'right',
    },
    emptyResults: {
        alignItems: 'center',
        padding: spacing.xl,
    },
    headerButton: {
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.s,
    },
    headerButtonText: {
        color: colors.white,
        fontSize: typography.fontSize.xl,
        fontWeight: 'bold',
    },
});

export default QuranReaderScreen;
