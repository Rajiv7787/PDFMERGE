const dropArea = document.getElementById("dropArea");
const fileInput = document.getElementById("fileInput");
const fileList = document.getElementById("fileList");
const mergeBtn = document.getElementById("mergeBtn");
const toast = document.getElementById("toast");

let pdfFiles = [];

function showToast(message){
    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(()=>{
        toast.classList.remove("show");
    },3000);
}

dropArea.addEventListener("click", ()=> fileInput.click());

fileInput.addEventListener("change",(e)=>{
    handleFiles(e.target.files);
});

dropArea.addEventListener("dragover",(e)=>{
    e.preventDefault();
});

dropArea.addEventListener("drop",(e)=>{
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
});

function handleFiles(files){

    [...files].forEach(file=>{

        if(file.type !== "application/pdf"){
            showToast("Only PDF files allowed");
            return;
        }

        pdfFiles.push(file);
    });

    renderFiles();
}

function renderFiles(){

    fileList.innerHTML = "";

    pdfFiles.forEach((file,index)=>{

        const div = document.createElement("div");

        div.className = "file-item";

        div.innerHTML = `
            <span>${file.name}</span>
            <button class="remove-btn" data-index="${index}">Remove</button>
        `;

        fileList.appendChild(div);
    });

    document.querySelectorAll(".remove-btn").forEach(btn=>{

        btn.addEventListener("click",()=>{

            const index = btn.dataset.index;

            pdfFiles.splice(index,1);

            renderFiles();
        });
    });

    new Sortable(fileList,{
        animation:150,
        onEnd:function(evt){

            const movedItem = pdfFiles.splice(evt.oldIndex,1)[0];

            pdfFiles.splice(evt.newIndex,0,movedItem);

            renderFiles();
        }
    });
}

mergeBtn.addEventListener("click", async ()=>{

    if(pdfFiles.length < 2){
        showToast("Upload at least 2 PDFs");
        return;
    }

    mergeBtn.innerHTML = "Merging...";

    try{

        const mergedPdf = await PDFLib.PDFDocument.create();

        for(const file of pdfFiles){

            const bytes = await file.arrayBuffer();

            const pdf = await PDFLib.PDFDocument.load(bytes);

            const copiedPages = await mergedPdf.copyPages(
                pdf,
                pdf.getPageIndices()
            );

            copiedPages.forEach((page)=>{
                mergedPdf.addPage(page);
            });
        }

        const mergedBytes = await mergedPdf.save();

        const blob = new Blob([mergedBytes],{
            type:"application/pdf"
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "merged.pdf";

        a.click();

        showToast("PDF merged successfully");

    }catch(error){

        console.error(error);

        showToast("Error merging PDFs");
    }

    mergeBtn.innerHTML = "Merge PDFs";
});
