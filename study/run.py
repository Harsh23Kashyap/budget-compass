"""Execute pinned released TorchScript predictors without training or rewriting outputs."""
import hashlib,json,platform,sys
from pathlib import Path
import torch
ROOT=Path(__file__).resolve().parents[1]
def main():
    output=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'results/first-predictions.jsonl'
    if output.exists(): raise FileExistsError(output)
    meta=json.loads((ROOT/'vendor/SOURCE.json').read_text())
    for path,digest in meta['files'].items():
        assert hashlib.sha256((ROOT/'vendor'/path).read_bytes()).hexdigest()==digest,path
    torch.set_num_threads(1)
    torch.set_num_interop_threads(1)
    models={}
    for name in ['switch','processing_element','output_vector_port','input_vector_port']:
        models[name]=torch.jit.load(str(ROOT/'vendor/estimation-models'/name/f'{name}_model.pt'),map_location='cpu').eval()
    output.parent.mkdir(exist_ok=True,parents=True)
    with output.open('x') as stream,torch.inference_mode():
        for i,case in enumerate(json.loads((ROOT/'data/cases.json').read_text())):
            inputs=torch.tensor(case['features'],dtype=torch.float32,device='cpu')
            prediction=models[case['model']](inputs)
            assert list(prediction.shape)==[4],(case['id'],list(prediction.shape))
            assert torch.isfinite(prediction).all(),case['id']
            row={**case,'raw':prediction.tolist()}
            stream.write(json.dumps(row,separators=(',',':'),allow_nan=False)+'\n');stream.flush()
            if (i+1)%100==0:print(f'{i+1} / 2160 complete',flush=True)
    print('Terminal complete: 2160 actual CPU TorchScript predictions',flush=True)
if __name__=='__main__':main()
