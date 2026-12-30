import { type ReactNode } from 'react'
import { View, ScrollView, type ViewStyle } from 'react-native'
import { creerStyles } from '../theme/theme'

interface ScreenProps {
  children: ReactNode
  /** En-tête fixe, au-dessus du contenu défilant. */
  entete?: ReactNode
  scroll?: boolean
  style?: ViewStyle
  contentContainerStyle?: ViewStyle
}

export function Screen({ children, entete, scroll = true, style, contentContainerStyle }: ScreenProps) {
  const styles = useStyles()
  return (
    <View style={[styles.root, style]}>
      {entete}
      {scroll ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[styles.content, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {children}
        </ScrollView>
      ) : children}
    </View>
  )
}

const useStyles = creerStyles(d => ({
  root: { flex: 1, backgroundColor: d.background },
  content: { paddingBottom: 32 },
}))
