"use client";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  ArrowRight,
  InfoIcon,
  PawPrintIcon,
  Download,
  Trash2,
  List,
} from "lucide-react";
import { useMediaQuery } from "@/hooks/media_query/useMediaQuery";
import { toast } from "sonner";
import { sexoOptions } from "@/helpers/sexo_animales";
import { purezaOptions } from "@/helpers/purezaOptions";
import { tipoReproduccionOptions } from "@/helpers/tipoReproduccionOptions";
import { dataProduccion } from "@/helpers/dataProduccion";
import { dataTipoProduccion } from "@/helpers/dataTipoProduccion";
import * as XLSX from "xlsx";

const especiesData = [
  { nombre: "Bovino" },
  { nombre: "Equino" },
  { nombre: "Porcino" },
  { nombre: "Avicola" },
  { nombre: "Caprino" },
];

const razasPorEspecie: Record<string, string[]> = {
  Bovino: [
    "Holstein",
    "Jersey",
    "Charolais",
    "Brahman",
    "Beef Master",
    "Brangus",
    "Pardo Suizo",
    "Gyr",
    "Hereford",
    "Santa Gertrudis",
    "Angus",
    "Simmental",
    "Senepol",
    "Cruzamiento con Cebú",
  ],
  Equino: [
    "Caballo Español",
    "Caballo Peruano",
    "Ibero",
    "Cuarto de Milla",
    "Árabe",
    "Barroco",
    "Frisón",
    "Gypsy Vanner",
    "Pura Sangre Inglés",
    "Pony de Shetland",
  ],
  Porcino: ["Landrace", "Duroc", "Hampshire", "Large White", "Pietrain"],
  Avicola: [
    "Postura",
    "Rhode Island Red",
    "Highline Brown",
    "Plymouth Rock",
    "Orpington",
    "Sussex",
    "Leghorn",
    "Cobb 500",
    "Ross 308",
  ],
  Caprino: ["Dorper", "Boer", "Española", "Nubia", "Saanen"],
};

interface AnimalLocal {
  id: string;
  createdAt: string;
  especie: string;
  sexo: string;
  color: string;
  identificador: string;
  razas: string[];
  pureza: string;
  tipo_reproduccion: string;
  produccion: string;
  tipo_produccion: string;
  fecha_nacimiento: string;
  tipo_alimentacion: any[];
  complementos: any[];
  medicamento: string;
  castrado: boolean;
  esterelizado: boolean;
  observaciones: string;
  compra_animal: boolean;
  nombre_criador_origen_animal: string;
  nombre_padre: string;
  arete_padre: string;
  razas_padre: string[];
  pureza_padre: string;
  nombre_criador_padre: string;
  nombre_propietario_padre: string;
  nombre_finca_origen_padre: string;
  nombre_madre: string;
  arete_madre: string;
  razas_madre: string[];
  pureza_madre: string;
  nombre_criador_madre: string;
  nombre_propietario_madre: string;
  nombre_finca_origen_madre: string;
  numero_parto_madre: number;
}

const CrearAnimalPage = () => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const [activeTab, setActiveTab] = useState("animal");
  const [showIdentifierHelp, setShowIdentifierHelp] = useState(false);
  const [showIdentifierHelpPadre, setShowIdentifierHelpPadre] = useState(false);
  const [showIdentifierHelpMadre, setShowIdentifierHelpMadre] = useState(false);
  const [animalesGuardados, setAnimalesGuardados] = useState<AnimalLocal[]>([]);
  const [showList, setShowList] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<any>({
    defaultValues: {
      identificador: "",
      arete_padre: "",
      arete_madre: "",
      razas: [],
      razas_padre: [],
      razas_madre: [],
    },
  });

  const especieSeleccionada = watch("especie");
  const razasDisponibles = especieSeleccionada
    ? razasPorEspecie[especieSeleccionada] || []
    : [];

  const selectedSexo = watch("sexo");

  useEffect(() => {
    const saved = localStorage.getItem("animales_locales");
    if (saved) {
      setAnimalesGuardados(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("animales_locales", JSON.stringify(animalesGuardados));
  }, [animalesGuardados]);

  useEffect(() => {
    if (selectedSexo === "Macho") {
      setValue("esterelizado", false);
    } else if (selectedSexo === "Hembra") {
      setValue("castrado", false);
    }
  }, [selectedSexo, setValue]);

  const getIdentifierPrefix = () => {
    const especie = watch("especie");
    const razas: string[] = watch("razas");
    const sexo = watch("sexo");

    if (!especie || !razas || razas.length === 0 || !sexo) return null;

    const especieCode = especie.slice(0, 2).toUpperCase();

    const razaCodes = razas.map((raza) => {
      const razaObj = Object.values(razasPorEspecie)
        .flat()
        .find((r) => r === raza);
      return razaObj
        ? razaObj.slice(0, 3).toUpperCase()
        : raza.slice(0, 3).toUpperCase();
    });

    const combinedRazaCode =
      razaCodes.length === 1 ? razaCodes[0] : `${razaCodes[0]}${razaCodes[1]}`;
    const sexoCode = sexo === "Macho" ? "1" : "2";

    return `${especieCode}${combinedRazaCode}${sexoCode}`;
  };

  const getIdentifierPrefixPadre = () => {
    const especie = watch("especie");
    const razasPadre: string[] = watch("razas_padre") || [];

    if (!especie || !razasPadre || razasPadre.length === 0) return null;

    const especieCode = especie.slice(0, 2).toUpperCase();

    const razaCodes = razasPadre.map((raza) => {
      const razaObj = Object.values(razasPorEspecie)
        .flat()
        .find((r) => r === raza);
      return razaObj
        ? razaObj.slice(0, 3).toUpperCase()
        : raza.slice(0, 3).toUpperCase();
    });

    const combinedRazaCode =
      razaCodes.length === 1 ? razaCodes[0] : `${razaCodes[0]}${razaCodes[1]}`;

    return `${especieCode}${combinedRazaCode}1`;
  };

  const getIdentifierPrefixMadre = () => {
    const especie = watch("especie");
    const razasMadre: string[] = watch("razas_madre") || [];

    if (!especie || !razasMadre || razasMadre.length === 0) return null;

    const especieCode = especie.slice(0, 2).toUpperCase();

    const razaCodes = razasMadre.map((raza) => {
      const razaObj = Object.values(razasPorEspecie)
        .flat()
        .find((r) => r === raza);
      return razaObj
        ? razaObj.slice(0, 3).toUpperCase()
        : raza.slice(0, 3).toUpperCase();
    });

    const combinedRazaCode =
      razaCodes.length === 1 ? razaCodes[0] : `${razaCodes[0]}${razaCodes[1]}`;

    return `${especieCode}${combinedRazaCode}2`;
  };

  const formatNumber = (num: string) => {
    return num.padStart(6, "0");
  };

  const [tempIdentificador, setTempIdentificador] = useState("");
  const [tempIdentificadorPadre, setTempIdentificadorPadre] = useState("");
  const [tempIdentificadorMadre, setTempIdentificadorMadre] = useState("");

  useEffect(() => {
    if (tempIdentificador && tempIdentificador.length === 6) {
      const prefix = getIdentifierPrefix();
      if (prefix) {
        const identificadorCompleto = `${prefix}-${formatNumber(tempIdentificador)}`;
        setValue("identificador", identificadorCompleto);
      }
    }
  }, [tempIdentificador, watch("especie"), watch("razas"), watch("sexo")]);

  useEffect(() => {
    if (tempIdentificadorPadre && tempIdentificadorPadre.length === 6) {
      const prefix = getIdentifierPrefixPadre();
      if (prefix) {
        const aretePadreCompleto = `${prefix}-${formatNumber(tempIdentificadorPadre)}`;
        setValue("arete_padre", aretePadreCompleto);
      }
    }
  }, [tempIdentificadorPadre, watch("especie"), watch("razas_padre")]);

  useEffect(() => {
    if (tempIdentificadorMadre && tempIdentificadorMadre.length === 6) {
      const prefix = getIdentifierPrefixMadre();
      if (prefix) {
        const areteMadreCompleto = `${prefix}-${formatNumber(tempIdentificadorMadre)}`;
        setValue("arete_madre", areteMadreCompleto);
      }
    }
  }, [tempIdentificadorMadre, watch("especie"), watch("razas_madre")]);

  const handleIdentifierChange = (input: string) => {
    const numbersOnly = input.replace(/\D/g, "").slice(0, 6);
    setTempIdentificador(numbersOnly);
  };

  const handleIdentifierChangePadre = (input: string) => {
    const numbersOnly = input.replace(/\D/g, "").slice(0, 6);
    setTempIdentificadorPadre(numbersOnly);
  };

  const handleIdentifierChangeMadre = (input: string) => {
    const numbersOnly = input.replace(/\D/g, "").slice(0, 6);
    setTempIdentificadorMadre(numbersOnly);
  };

  const onSubmit = (data: any) => {
    if (!data.especie) {
      toast.error("Debes seleccionar una especie");
      return;
    }

    if (!data.razas || data.razas.length === 0) {
      toast.error("Debes seleccionar al menos una raza");
      return;
    }

    if (!data.sexo) {
      toast.error("Debes seleccionar un sexo");
      return;
    }

    if (!data.identificador) {
      toast.error("Debes ingresar el identificador del animal");
      return;
    }

    const nuevoAnimal: AnimalLocal = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      especie: data.especie,
      sexo: data.sexo,
      color: data.color || "",
      identificador: data.identificador,
      razas: data.razas,
      pureza: data.pureza || "",
      tipo_reproduccion: data.tipo_reproduccion || "",
      produccion: data.produccion || "",
      tipo_produccion: data.tipo_produccion || "",
      fecha_nacimiento: data.fecha_nacimiento || "",
      tipo_alimentacion: data.tipo_alimentacion || [],
      complementos: data.complementos || [],
      medicamento: data.medicamento || "",
      castrado: data.castrado || false,
      esterelizado: data.esterelizado || false,
      observaciones: data.observaciones || "",
      compra_animal: data.compra_animal || false,
      nombre_criador_origen_animal: data.nombre_criador_origen_animal || "",
      nombre_padre: data.nombre_padre || "",
      arete_padre: data.arete_padre || "",
      razas_padre: data.razas_padre || [],
      pureza_padre: data.pureza_padre || "",
      nombre_criador_padre: data.nombre_criador_padre || "",
      nombre_propietario_padre: data.nombre_propietario_padre || "",
      nombre_finca_origen_padre: data.nombre_finca_origen_padre || "",
      nombre_madre: data.nombre_madre || "",
      arete_madre: data.arete_madre || "",
      razas_madre: data.razas_madre || [],
      pureza_madre: data.pureza_madre || "",
      nombre_criador_madre: data.nombre_criador_madre || "",
      nombre_propietario_madre: data.nombre_propietario_madre || "",
      nombre_finca_origen_madre: data.nombre_finca_origen_madre || "",
      numero_parto_madre: data.numero_parto_madre || 0,
    };

    setAnimalesGuardados([...animalesGuardados, nuevoAnimal]);
    toast.success("Animal guardado localmente");
    reset();
    setTempIdentificador("");
    setTempIdentificadorPadre("");
    setTempIdentificadorMadre("");
    setActiveTab("animal");
  };

  const exportToExcel = () => {
    const exportData = animalesGuardados.map((animal) => ({
      ID: animal.id,
      "Fecha Creación": new Date(animal.createdAt).toLocaleString(),
      Especie: animal.especie,
      Sexo: animal.sexo,
      Color: animal.color,
      Identificador: animal.identificador,
      Razas: animal.razas.join(", "),
      Pureza: animal.pureza,
      "Tipo Reproducción": animal.tipo_reproduccion,
      Producción: animal.produccion,
      "Tipo Producción": animal.tipo_produccion,
      "Fecha Nacimiento": animal.fecha_nacimiento,
      Medicamento: animal.medicamento,
      Castrado: animal.castrado ? "Sí" : "No",
      Esterilizado: animal.esterelizado ? "Sí" : "No",
      Observaciones: animal.observaciones,
      "Compra Animal": animal.compra_animal ? "Sí" : "No",
      "Nombre Criador Origen": animal.nombre_criador_origen_animal,
      "Nombre Padre": animal.nombre_padre,
      "Arete Padre": animal.arete_padre,
      "Razas Padre": animal.razas_padre.join(", "),
      "Pureza Padre": animal.pureza_padre,
      "Nombre Criador Padre": animal.nombre_criador_padre,
      "Nombre Propietario Padre": animal.nombre_propietario_padre,
      "Finca Origen Padre": animal.nombre_finca_origen_padre,
      "Nombre Madre": animal.nombre_madre,
      "Arete Madre": animal.arete_madre,
      "Razas Madre": animal.razas_madre.join(", "),
      "Pureza Madre": animal.pureza_madre,
      "Nombre Criador Madre": animal.nombre_criador_madre,
      "Nombre Propietario Madre": animal.nombre_propietario_madre,
      "Finca Origen Madre": animal.nombre_finca_origen_madre,
      "Número Parto Madre": animal.numero_parto_madre,
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Animales");
    XLSX.writeFile(
      wb,
      `animales_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
    toast.success("Archivo Excel exportado");
  };

  const deleteAnimal = (id: string) => {
    setAnimalesGuardados(animalesGuardados.filter((a) => a.id !== id));
    toast.success("Animal eliminado");
  };

  const deleteAllAnimals = () => {
    if (confirm("¿Estás seguro de que quieres eliminar todos los animales?")) {
      setAnimalesGuardados([]);
      toast.success("Todos los animales han sido eliminados");
    }
  };

  if (showList) {
    return (
      <div className="container mx-auto max-w-6xl p-4">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">
              Animales Guardados ({animalesGuardados.length})
            </h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowList(false)} variant="outline">
              <PawPrintIcon className="h-4 w-4 mr-2" />
              Nuevo Animal
            </Button>
            {animalesGuardados.length > 0 && (
              <>
                <Button onClick={exportToExcel} variant="default">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar Excel
                </Button>
                <Button onClick={deleteAllAnimals} variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Eliminar Todos
                </Button>
              </>
            )}
          </div>
        </div>

        {animalesGuardados.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-gray-500">No hay animales guardados</p>
              <Button onClick={() => setShowList(false)} className="mt-4">
                Crear primer animal
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {animalesGuardados.map((animal) => (
              <Card key={animal.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
                      <div>
                        <p>
                          <strong>Identificador:</strong> {animal.identificador}
                        </p>
                        <p>
                          <strong>Especie:</strong> {animal.especie}
                        </p>
                        <p>
                          <strong>Sexo:</strong> {animal.sexo}
                        </p>
                        <p>
                          <strong>Razas:</strong> {animal.razas.join(", ")}
                        </p>
                        <p>
                          <strong>Fecha Creación:</strong>{" "}
                          {new Date(animal.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        {animal.nombre_padre && (
                          <p>
                            <strong>Padre:</strong> {animal.nombre_padre}
                          </p>
                        )}
                        {animal.nombre_madre && (
                          <p>
                            <strong>Madre:</strong> {animal.nombre_madre}
                          </p>
                        )}
                        {animal.fecha_nacimiento && (
                          <p>
                            <strong>Nacimiento:</strong>{" "}
                            {animal.fecha_nacimiento}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      onClick={() => deleteAnimal(animal.id)}
                      variant="ghost"
                      size="sm"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <PawPrintIcon className="h-8 w-8 mr-2 ml-2" />
          <h1 className="text-3xl font-bold">Crear Nuevo Animal</h1>
        </div>
        {animalesGuardados.length > 0 && (
          <Button onClick={() => setShowList(true)} variant="outline">
            <List className="h-4 w-4 mr-2" />
            Ver Lista ({animalesGuardados.length})
          </Button>
        )}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full h-[90vh]"
      >
        <TabsList className="grid grid-cols-3 mb-6">
          <TabsTrigger value="animal">Datos Animal</TabsTrigger>
          <TabsTrigger value="padre">Datos Padre</TabsTrigger>
          <TabsTrigger value="madre">Datos Madre</TabsTrigger>
        </TabsList>

        <form onSubmit={handleSubmit(onSubmit)}>
          <TabsContent value="animal">
            <Card>
              <CardHeader>
                <CardTitle>Datos del Animal</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Especie *</Label>
                  <Select
                    value={watch("especie") || ""}
                    onValueChange={(value) => {
                      setValue("especie", value);
                      setValue("razas", []);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una especie" />
                    </SelectTrigger>
                    <SelectContent>
                      {especiesData.map((especie) => (
                        <SelectItem key={especie.nombre} value={especie.nombre}>
                          {especie.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Sexo *</Label>
                  <Select
                    value={watch("sexo") || ""}
                    onValueChange={(value) => setValue("sexo", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un sexo" />
                    </SelectTrigger>
                    <SelectContent>
                      {sexoOptions.map((sexo) => (
                        <SelectItem key={sexo.value} value={sexo.value}>
                          {sexo.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Color</Label>
                  <Input
                    {...register("color")}
                    placeholder="Color del animal"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Arete (6 dígitos) *</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={tempIdentificador}
                      onChange={(e) => handleIdentifierChange(e.target.value)}
                      placeholder="000000"
                      maxLength={6}
                      className="flex-1"
                    />
                    <TooltipProvider>
                      <Tooltip
                        open={showIdentifierHelp}
                        onOpenChange={setShowIdentifierHelp}
                      >
                        <TooltipTrigger asChild>
                          <Button type="button" variant="outline" size="icon">
                            <InfoIcon className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            PRIMEROS SEIS DÍGITOS DE IDENTIFICACIÓN DEL ARETE
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  {watch("identificador") && (
                    <p className="text-sm text-green-600">
                      Identificador completo: {watch("identificador")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Razas del Animal *</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      const currentValues = watch("razas") || [];
                      if (!currentValues.includes(value)) {
                        setValue("razas", [...currentValues, value]);
                      }
                    }}
                    disabled={!especieSeleccionada}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          especieSeleccionada
                            ? "Selecciona una o más razas"
                            : "Primero selecciona una especie"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {razasDisponibles
                        .filter((raza) => !watch("razas")?.includes(raza))
                        .map((raza) => (
                          <SelectItem key={raza} value={raza}>
                            {raza}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {watch("razas")?.map((raza: string) => (
                      <span
                        key={raza}
                        className="bg-primary text-primary-foreground px-2 py-1 rounded text-sm flex items-center gap-1"
                      >
                        {raza}
                        <button
                          type="button"
                          onClick={() => {
                            const currentValues = watch("razas") || [];
                            setValue(
                              "razas",
                              currentValues.filter((v: string) => v !== raza),
                            );
                          }}
                          className="ml-1 rounded-full hover:bg-primary-foreground hover:text-primary"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Nivel de Pureza</Label>
                  <Select
                    value={watch("pureza") || ""}
                    onValueChange={(value) => setValue("pureza", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona nivel de pureza" />
                    </SelectTrigger>
                    <SelectContent>
                      {purezaOptions.map((pureza) => (
                        <SelectItem key={pureza.value} value={pureza.value}>
                          {pureza.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tipo de Reproducción</Label>
                  <Select
                    value={watch("tipo_reproduccion") || ""}
                    onValueChange={(value) =>
                      setValue("tipo_reproduccion", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona tipo de reproducción" />
                    </SelectTrigger>
                    <SelectContent>
                      {tipoReproduccionOptions.map((tipo) => (
                        <SelectItem key={tipo.value} value={tipo.value}>
                          {tipo.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Producción</Label>
                  <Select
                    value={watch("produccion") || ""}
                    onValueChange={(value) => setValue("produccion", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona la producción" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataProduccion.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tipo de Producción</Label>
                  <Select
                    value={watch("tipo_produccion") || ""}
                    onValueChange={(value) =>
                      setValue("tipo_produccion", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona tipo de producción" />
                    </SelectTrigger>
                    <SelectContent>
                      {dataTipoProduccion.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Fecha de Nacimiento</Label>
                  <Input
                    type="date"
                    {...register("fecha_nacimiento")}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Características</Label>
                  <Textarea
                    {...register("observaciones")}
                    placeholder="Características del animal"
                    className="min-h-25"
                  />
                </div>

                {watch("sexo") === "Macho" && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={watch("castrado") || false}
                      onCheckedChange={(checked) =>
                        setValue("castrado", checked === true)
                      }
                    />
                    <Label>Castrado</Label>
                  </div>
                )}

                {watch("sexo") === "Hembra" && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={watch("esterelizado") || false}
                      onCheckedChange={(checked) =>
                        setValue("esterelizado", checked === true)
                      }
                    />
                    <Label>Esterilizado</Label>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    checked={watch("compra_animal") || false}
                    onCheckedChange={(checked) =>
                      setValue("compra_animal", checked === true)
                    }
                  />
                  <Label>¿Animal fue comprado?</Label>
                </div>

                {watch("compra_animal") && (
                  <div className="space-y-2">
                    <Label>Nombre del criador (origen)</Label>
                    <Input
                      {...register("nombre_criador_origen_animal")}
                      placeholder="Nombre del criador"
                    />
                  </div>
                )}

                <Button type="button" onClick={() => setActiveTab("padre")}>
                  Datos del Padre <ArrowRight />
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="padre">
            <Card>
              <CardHeader>
                <CardTitle>Datos del Padre</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre Padre (opcional)</Label>
                  <Input
                    {...register("nombre_padre")}
                    placeholder="Nombre del padre"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Arete Padre (6 dígitos)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={tempIdentificadorPadre}
                      onChange={(e) =>
                        handleIdentifierChangePadre(e.target.value)
                      }
                      placeholder="000000"
                      maxLength={6}
                      className="flex-1"
                    />
                    <TooltipProvider>
                      <Tooltip
                        open={showIdentifierHelpPadre}
                        onOpenChange={setShowIdentifierHelpPadre}
                      >
                        <TooltipTrigger asChild>
                          <Button type="button" variant="outline" size="icon">
                            <InfoIcon className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            PRIMEROS SEIS DÍGITOS DE IDENTIFICACIÓN DEL ARETE
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  {watch("arete_padre") && (
                    <p className="text-sm text-green-600">
                      Arete completo: {watch("arete_padre")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Razas del Padre</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      const currentValues = watch("razas_padre") || [];
                      if (!currentValues.includes(value)) {
                        setValue("razas_padre", [...currentValues, value]);
                      }
                    }}
                    disabled={!especieSeleccionada}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          especieSeleccionada
                            ? "Selecciona una o más razas"
                            : "Primero selecciona una especie"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {razasDisponibles
                        .filter((raza) => !watch("razas_padre")?.includes(raza))
                        .map((raza) => (
                          <SelectItem key={raza} value={raza}>
                            {raza}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {watch("razas_padre")?.map((raza: string) => (
                      <span
                        key={raza}
                        className="bg-primary text-primary-foreground px-2 py-1 rounded text-sm flex items-center gap-1"
                      >
                        {raza}
                        <button
                          type="button"
                          onClick={() => {
                            const currentValues = watch("razas_padre") || [];
                            setValue(
                              "razas_padre",
                              currentValues.filter((v: string) => v !== raza),
                            );
                          }}
                          className="ml-1 rounded-full hover:bg-primary-foreground hover:text-primary"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Nivel de Pureza del Padre</Label>
                  <Select
                    value={watch("pureza_padre") || ""}
                    onValueChange={(value) => setValue("pureza_padre", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona nivel de pureza" />
                    </SelectTrigger>
                    <SelectContent>
                      {purezaOptions.map((pureza) => (
                        <SelectItem key={pureza.value} value={pureza.value}>
                          {pureza.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Nombre Criador del Padre</Label>
                  <Input
                    {...register("nombre_criador_padre")}
                    placeholder="Nombre del criador"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nombre Propietario del Padre</Label>
                  <Input
                    {...register("nombre_propietario_padre")}
                    placeholder="Nombre del propietario"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nombre de la Finca de Origen del Padre</Label>
                  <Input
                    {...register("nombre_finca_origen_padre")}
                    placeholder="Nombre de la finca"
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("animal")}
                  >
                    Anterior
                  </Button>
                  <Button type="button" onClick={() => setActiveTab("madre")}>
                    Datos de la Madre <ArrowRight />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="madre">
            <Card>
              <CardHeader>
                <CardTitle>Datos de la Madre</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Nombre Madre (opcional)</Label>
                  <Input
                    {...register("nombre_madre")}
                    placeholder="Nombre de la madre"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Arete Madre (6 dígitos)</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={tempIdentificadorMadre}
                      onChange={(e) =>
                        handleIdentifierChangeMadre(e.target.value)
                      }
                      placeholder="000000"
                      maxLength={6}
                      className="flex-1"
                    />
                    <TooltipProvider>
                      <Tooltip
                        open={showIdentifierHelpMadre}
                        onOpenChange={setShowIdentifierHelpMadre}
                      >
                        <TooltipTrigger asChild>
                          <Button type="button" variant="outline" size="icon">
                            <InfoIcon className="h-4 w-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            PRIMEROS SEIS DÍGITOS DE IDENTIFICACIÓN DEL ARETE
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  {watch("arete_madre") && (
                    <p className="text-sm text-green-600">
                      Arete completo: {watch("arete_madre")}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Razas de la Madre</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      const currentValues = watch("razas_madre") || [];
                      if (!currentValues.includes(value)) {
                        setValue("razas_madre", [...currentValues, value]);
                      }
                    }}
                    disabled={!especieSeleccionada}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          especieSeleccionada
                            ? "Selecciona una o más razas"
                            : "Primero selecciona una especie"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {razasDisponibles
                        .filter((raza) => !watch("razas_madre")?.includes(raza))
                        .map((raza) => (
                          <SelectItem key={raza} value={raza}>
                            {raza}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {watch("razas_madre")?.map((raza: string) => (
                      <span
                        key={raza}
                        className="bg-primary text-primary-foreground px-2 py-1 rounded text-sm flex items-center gap-1"
                      >
                        {raza}
                        <button
                          type="button"
                          onClick={() => {
                            const currentValues = watch("razas_madre") || [];
                            setValue(
                              "razas_madre",
                              currentValues.filter((v: string) => v !== raza),
                            );
                          }}
                          className="ml-1 rounded-full hover:bg-primary-foreground hover:text-primary"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Nivel de pureza</Label>
                  <Select
                    value={watch("pureza_madre") || ""}
                    onValueChange={(value) => setValue("pureza_madre", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona nivel de pureza" />
                    </SelectTrigger>
                    <SelectContent>
                      {purezaOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Nombre Criador</Label>
                  <Input
                    {...register("nombre_criador_madre")}
                    placeholder="Nombre del criador"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nombre Propietario</Label>
                  <Input
                    {...register("nombre_propietario_madre")}
                    placeholder="Nombre del propietario"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Número de parto</Label>
                  <Input
                    type="number"
                    {...register("numero_parto_madre")}
                    placeholder="Número de parto"
                    min={1}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Nombre de la finca</Label>
                  <Input
                    {...register("nombre_finca_origen_madre")}
                    placeholder="Nombre de la finca de origen"
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("padre")}
                  >
                    Anterior
                  </Button>
                  <Button type="submit">Guardar Animal</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </form>
      </Tabs>
    </div>
  );
};

export default CrearAnimalPage;
