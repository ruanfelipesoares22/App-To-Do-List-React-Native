import { MaterialIcons } from "@expo/vector-icons"; // icones
import Checkbox from "expo-checkbox"; //Checkbox
import EmojiPicker from 'react-native-emoji-chooser'; //emojiPicker
import AsyncStorage from '@react-native-async-storage/async-storage';//Salva as preferencias
import { LogBox } from 'react-native';//logbox para suprimir erros de log
import { StatusBar } from 'expo-status-bar';//Status bar
import { useState } from "react";// usestate reaaact
import {
    Keyboard, KeyboardAvoidingView, Platform,
    StyleSheet, Text, TextInput,
    Modal, View, Pressable, ScrollView
} from 'react-native';

LogBox.ignoreLogs(['VirtualizedLists should never be nested']);



export default function App() {

    const [listaTarefas, setListaTarefas] = useState([]);

    const tarefasPendentes = listaTarefas.filter(item => !item.feita);
    const tarefasRealizadas = listaTarefas.filter(item => item.feita);

    const [modalVisivel, setModalVisivel] = useState(false);
    const [novaTarefa, setNovaTarefa] = useState("");
    const [categoria, setCategoria] = useState("");
    const [selectedEmoji, setSelectedEmoji] = useState("😀");
    const [emojiPickerAberto, setEmojiPickerAberto] = useState(false);

    {/* Pegar data do dia e formatar */ }
    function getDataFormatada() {
        const data = new Date();
        const dia = data.getDate();
        const ano = data.getFullYear();
        const meses = [
            'Janeiro', 'Fevereiro', 'Março', 'Abril',
            'Maio', 'Junho', 'Julho', 'Agosto',
            'Setembro', 'Outubro', 'Novembro', 'Dezembro'
        ];
        const mes = meses[data.getMonth()];
        return `${dia} de ${mes} de ${ano}`;
    }

    {/* Adicionar tarefa */ }
    function adicionar() {
        if (!novaTarefa.trim()) return;

        setListaTarefas(prev => [...prev, {
            id: Date.now(),
            descricao: novaTarefa.trim(),
            categoria: categoria.trim() || "Geral",
            emoji: selectedEmoji,
            feita: false,
        }]);

        setNovaTarefa("");
        setCategoria("");
        setSelectedEmoji("😀");
        setEmojiPickerAberto(false);
        setModalVisivel(false);
    }

    {/* Marcar a  tarefa como realizada */ }
    function mudarStatus(indiceTarefa) {
        const listaTarefaAtualizada = listaTarefas.map(tarefa => {
            if (tarefa.id === indiceTarefa) {
                return { ...tarefa, feita: !tarefa.feita };
            }
            return tarefa;
        });
        setListaTarefas(listaTarefaAtualizada);
    }

    {/* Controla os checkbox das tarefas */ }
    function renderTarefa(item) {
        return (
            <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 4 }}>
                {/* Checkbox da tarefa realizada */}
                <Checkbox
                    value={item.feita}
                    onValueChange={() => mudarStatus(item.id)}
                    color={item.feita ? '#000000' : undefined}
                />
                {/* Detalhes da Tarefa realizada */}
                <Text style={{ marginLeft: 8, color: '#999' }}>
                    {item.descricao}
                </Text>
            </View>
        );
    }
    {/* Fechar modal ao clicar fora */ }
    function fecharModal() {
        Keyboard.dismiss();
        setModalVisivel(false);
        setEmojiPickerAberto(false);
    }

    return (
        <View style={styles.container}>
            {/* Status Bar */}
            <StatusBar style="auto" />

            {/* View data, contagem */}
            <View style={styles.superior}>
                {/* Dia Atual */}
                <Text style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 2, color: '#000' }}>
                    {getDataFormatada()}
                </Text>
                {/* Contagem das tarefas realizadas e incompletas */}
                <Text style={{ fontSize: 13, fontWeight: 'bold', color: '#000' }}>
                    {tarefasPendentes.length} incompletas, {tarefasRealizadas.length} realizadas
                </Text>
                {/* Linha */}
                <View style={{ height: 1, backgroundColor: '#E0E0E0', marginHorizontal: 20 }} />
            </View>

            <ScrollView
                style={{ flex: 1 }, { height: 100 }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
                keyboardShouldPersistTaps="handled"
            >
                {/* Incompletas */}
                <View style={styles.scIncompletas}>
                    <Text style={styles.titulo}>Incompletas</Text>
                    {tarefasPendentes.length === 0
                        ? <Text style={{ color: '#999' }}>Nenhuma tarefa pendente.</Text>
                        : tarefasPendentes.map(item => (
                            <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 4 }}>
                                {/* Checkbox da tarefa pendente*/}
                                <Checkbox
                                    value={item.feita}
                                    onValueChange={() => mudarStatus(item.id)}
                                />
                                {/* Detalhes da Tarefa pendente */}
                                <View style={{ marginLeft: 8 }}>
                                    <Text style={{ fontWeight: 'bold' }}>{item.descricao}</Text>
                                    <Text style={{ color: '#666', fontSize: 12 }}>{item.emoji} {item.categoria}</Text>
                                </View>
                            </View>
                        ))
                    }
                </View>

                {/* Seção Realizadas */}
                <View style={styles.scRealizadas}>
                    <Text style={styles.titulo}>Realizadas</Text>
                    {tarefasRealizadas.length === 0
                        ? <Text style={{ color: '#999' }}>Nenhuma tarefa concluída ainda.</Text>
                        : tarefasRealizadas.map(renderTarefa)
                    }
                </View>
            </ScrollView>

            {/* Botão flutuante. Trocada o onPress, porque por algum motivo estava salvando os inputs */}
            <Pressable style={styles.fab} onPress={() => {
                setNovaTarefa("");
                setCategoria("");
                setSelectedEmoji("😀");
                setEmojiPickerAberto(false);
                setModalVisivel(true);
            }}>
                <MaterialIcons name="add" size={38} color="#fff" />
            </Pressable>

            {/* Modal */}
            <Modal
                visible={modalVisivel}
                animationType="slide"
                transparent={true}
                onRequestClose={fecharModal}
            >
                {/* Teclado view*/}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1, justifyContent: 'flex-end' }}
                >
                    {/* Overlay fecha ao tocar fora */}
                    <Pressable style={styles.modalOverlay} onPress={fecharModal}>

                        {/* stopPropagation evita fechar ao tocar dentro do card */}
                        <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>

                            <Text style={styles.titulo}>Tarefa</Text>

                            {/* Formulário cadastro da tarefa */}
                            <View style={styles.modalForm}>

                                {/* Campo tarefa */}
                                <TextInput
                                    style={styles.input}
                                    placeholder="Estudar mobile..."
                                    value={novaTarefa}
                                    onChangeText={setNovaTarefa}
                                />

                                {/* Linha emoji e categoria */}
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>

                                    {/* emoji */}
                                    <View style={[styles.emojiCol, { flexDirection: 'column' }]}>
                                        <Text style={styles.titulo}>Emoji</Text>
                                        <Pressable onPress={() => {
                                            Keyboard.dismiss();
                                            setEmojiPickerAberto(p => !p)
                                        }}>
                                            <Text style={{ fontSize: 28 }}>{selectedEmoji}</Text>
                                        </Pressable>
                                    </View>

                                    {/* categoria */}
                                    <View style={[styles.categoriaCol, { flexDirection: 'column' }]}>
                                        <Text style={styles.titulo}>Categoria</Text>
                                        <TextInput
                                            style={[styles.input, { marginVertical: 0 }]}
                                            placeholder="Estudos"
                                            value={categoria}
                                            onChangeText={setCategoria}
                                        />
                                    </View>

                                </View>

                                {/* Picker do emoji */}
                                {emojiPickerAberto && (
                                    <View style={{ height: 180, overflow: 'hidden', borderRadius: 10 }}>
                                        <EmojiPicker
                                            onSelect={emoji => {
                                                setSelectedEmoji(emoji);      // atualiza o emoji 
                                                setEmojiPickerAberto(false);  // fecha ao selecionar
                                            }}
                                            mode="light"
                                            lang="en"
                                            columnCount={8}
                                        />
                                    </View>
                                )}

                            </View>

                            {/* botão Criar */}
                            <Pressable style={styles.botao} onPress={adicionar}>
                                <Text style={styles.texto}>Criar</Text>
                            </Pressable>

                        </Pressable>
                    </Pressable>
                </KeyboardAvoidingView>
            </Modal>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        padding: 16,
    },
    superior: {
        paddingTop: 48,
        paddingHorizontal: 20,
        paddingBottom: 8,
    },
    scIncompletas: {
        width: '100%',
        marginVertical: 12,
    },
    scRealizadas: {
        width: '100%',
        marginVertical: 12,
    },
    titulo: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#FFF',
        borderRadius: 5,
        borderColor: '#ebe9e9',
        borderWidth: 2,
        width: '100%',
        padding: 10,
        marginVertical: 8,
    },
    fab: {
        position: "absolute",
        bottom: 32,
        right: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "#515CC6",
        alignItems: "center",
        justifyContent: "center",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#e7e7e7',
        padding: 24,
    },
    emojiCol: {
        width: 72,
        alignItems: 'center',
        justifyContent: 'center',
    },
    categoriaCol: {
        flex: 1,
        marginLeft: 8,
    },
    emojiBtn: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: '#f0eeff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    botao: {
        backgroundColor: '#515CC6',
        padding: 16,
        borderRadius: 12,
        marginTop: 8,
        width: 200,
        height: 50,
        alignSelf: 'center',
    },
    texto: {
        color: '#FFF',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    }
});